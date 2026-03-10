import { createHash } from "node:crypto";

import { headers } from "next/headers";
import { z } from "zod";

import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const viewSchema = z.object({
  visitorId: z.string().trim().min(8).max(120),
});

type RouteContext = {
  params: Promise<{
    postId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    if (!prisma) {
      return Response.json({ error: "Database is not configured." }, { status: 503 });
    }

    const { postId } = await context.params;
    const parsed = viewSchema.safeParse(await request.json());

    if (!parsed.success) {
      return Response.json({ error: "Invalid view payload." }, { status: 400 });
    }

    const post = await prisma.post.findFirst({
      where: {
        id: postId,
        status: "PUBLISHED",
        visibility: "PUBLIC",
      },
      select: {
        id: true,
      },
    });

    if (!post) {
      return Response.json({ error: "Post not found." }, { status: 404 });
    }

    const session = await getCurrentSession();
    const headerStore = await headers();
    const forwardedFor = headerStore.get("x-forwarded-for") ?? "";
    const clientIp = forwardedFor.split(",")[0]?.trim() ?? "";
    const sessionHash = hashValue(parsed.data.visitorId);
    const ipHash = clientIp ? hashValue(clientIp) : null;
    const dedupeWindow = new Date(Date.now() - 1000 * 60 * 60 * 12);
    const dedupeFilters: Array<{ sessionHash: string } | { userId: string }> = [
      {
        sessionHash,
      },
    ];

    if (session?.user?.id) {
      dedupeFilters.push({
        userId: session.user.id,
      });
    }

    const existing = await prisma.postView.findFirst({
      where: {
        postId,
        createdAt: {
          gte: dedupeWindow,
        },
        OR: dedupeFilters,
      },
      select: {
        id: true,
      },
    });

    if (!existing) {
      await prisma.postView.create({
        data: {
          postId,
          userId: session?.user?.id ?? null,
          sessionHash,
          ipHash,
        },
      });
    }

    const viewCount = await prisma.postView.count({
      where: {
        postId,
      },
    });

    return Response.json({
      viewCount,
    });
  } catch {
    return Response.json({ error: "View tracking is currently unavailable." }, { status: 503 });
  }
}

function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
