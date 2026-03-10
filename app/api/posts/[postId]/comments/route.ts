import { z } from "zod";

import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createReactionSummary, mapDbComment, publicCommentInclude } from "@/server/data/public-records";

const commentSchema = z.object({
  body: z.string().trim().min(1).max(5000),
  parentId: z.string().trim().min(1).nullable().optional(),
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

    const session = await getCurrentSession();

    if (!session?.user?.id) {
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }

    const { postId } = await context.params;
    const [post, siteSettings] = await Promise.all([
      prisma.post.findFirst({
        where: {
          id: postId,
          status: "PUBLISHED",
          visibility: "PUBLIC",
        },
        select: {
          id: true,
        },
      }),
      prisma.siteSettings.findUnique({
        where: {
          id: 1,
        },
        select: {
          commentsEnabled: true,
        },
      }),
    ]);

    if (!post) {
      return Response.json({ error: "Post not found." }, { status: 404 });
    }

    if (siteSettings && !siteSettings.commentsEnabled) {
      return Response.json({ error: "Comments are currently disabled." }, { status: 403 });
    }

    const parsed = commentSchema.safeParse(await request.json());

    if (!parsed.success) {
      return Response.json({ error: "Invalid comment payload." }, { status: 400 });
    }

    if (parsed.data.parentId) {
      const parent = await prisma.comment.findFirst({
        where: {
          id: parsed.data.parentId,
          postId,
          status: "VISIBLE",
        },
        select: {
          id: true,
        },
      });

      if (!parent) {
        return Response.json({ error: "Parent comment not found." }, { status: 404 });
      }
    }

    const created = await prisma.comment.create({
      data: {
        postId,
        authorId: session.user.id,
        parentId: parsed.data.parentId ?? null,
        body: parsed.data.body,
        status: "VISIBLE",
      },
      include: publicCommentInclude,
    });

    return Response.json({
      comment: mapDbComment(created, createReactionSummary()),
    });
  } catch {
    return Response.json({ error: "Comment storage is currently unavailable." }, { status: 503 });
  }
}
