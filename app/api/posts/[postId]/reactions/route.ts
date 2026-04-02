import { z } from "zod";

import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPublicSiteSettings } from "@/server/data/repository";
import { getEmptyReactionSummary } from "@/server/data/repository";
import { buildReactionSummaryMap } from "@/server/data/public-records";

const reactionSchema = z.object({
  type: z.enum(["LIKE", "LOVE", "INSIGHTFUL", "DISAGREE"]),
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

    const siteSettings = await getPublicSiteSettings();

    if (!siteSettings.featureFlags.reactions) {
      return Response.json({ error: "Reactions are currently disabled." }, { status: 403 });
    }

    const { postId } = await context.params;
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

    const parsed = reactionSchema.safeParse(await request.json());

    if (!parsed.success) {
      return Response.json({ error: "Invalid reaction payload." }, { status: 400 });
    }

    const existing = await prisma.reaction.findUnique({
      where: {
        userId_postId: {
          userId: session.user.id,
          postId,
        },
      },
      select: {
        id: true,
        type: true,
      },
    });

    let selectedReaction: string | null = parsed.data.type;

    if (existing?.type === parsed.data.type) {
      await prisma.reaction.delete({
        where: {
          id: existing.id,
        },
      });
      selectedReaction = null;
    } else if (existing) {
      await prisma.reaction.update({
        where: {
          id: existing.id,
        },
        data: {
          type: parsed.data.type,
        },
      });
    } else {
      await prisma.reaction.create({
        data: {
          type: parsed.data.type,
          userId: session.user.id,
          postId,
        },
      });
    }

    const reactionRows = await prisma.reaction.groupBy({
      by: ["postId", "type"],
      where: {
        postId,
      },
      _count: {
        _all: true,
      },
    });

    const reactions =
      buildReactionSummaryMap(reactionRows, "postId").get(postId) ?? getEmptyReactionSummary();

    return Response.json({
      reactions,
      selectedReaction,
    });
  } catch {
    return Response.json({ error: "Reaction storage is currently unavailable." }, { status: 503 });
  }
}
