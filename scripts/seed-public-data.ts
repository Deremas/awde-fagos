import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to seed public data.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(
    createPgPoolConfig(process.env.DATABASE_URL, {
      rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== "false",
    }),
  ),
});
const fixtureModule = (await import(
  new URL("../data/editorial-fixtures.ts", import.meta.url).href
)) as typeof import("../data/editorial-fixtures");
const {
  comments,
  posts,
  settings,
  categories,
  tags,
  draftRequests,
  editRequests,
  revisionReviews,
  editorialSnapshot,
} = fixtureModule;

type FlattenedComment = {
  id: string;
  postId: string;
  parentId: string | null;
  body: string;
  createdAt: Date;
  status: "VISIBLE" | "HIDDEN" | "DELETED";
  author?: {
    id: string;
    name: string;
    email: string;
    role: "USER" | "MEMBER" | "AUTHOR" | "EDITOR" | "ADMIN";
    canCreateDraft: boolean;
    showRoleBadge: boolean;
    preferredLocale: "am" | "en";
    preferredTheme: "light" | "dark";
    isMember: boolean;
    bio: string;
  };
  reactions: Record<"LIKE" | "LOVE" | "INSIGHTFUL" | "DISAGREE", number>;
};

async function main() {
  console.info("[seed] collecting fixture users");

  const users = collectUsers();
  const userIdByFixtureId = new Map<string, string>();

  for (const user of users) {
    const dbUser = await prisma.user.upsert({
      where: {
        email: user.email,
      },
      update: {
        name: user.name,
        role: user.role,
        canCreateDraft: user.canCreateDraft,
        showRoleBadge: user.showRoleBadge,
        preferredLocale: user.preferredLocale,
        preferredTheme: user.preferredTheme,
        isMember: user.isMember,
        bio: user.bio,
      },
      create: {
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: true,
        role: user.role,
        canCreateDraft: user.canCreateDraft,
        showRoleBadge: user.showRoleBadge,
        preferredLocale: user.preferredLocale,
        preferredTheme: user.preferredTheme,
        isMember: user.isMember,
        bio: user.bio,
      },
    });

    userIdByFixtureId.set(user.id, dbUser.id);
  }

  console.info("[seed] upserting taxonomy");

  for (const category of categories) {
    await prisma.category.upsert({
      where: {
        slug: category.slug,
      },
      update: {
        name: category.name,
        description: category.description,
        isActive: category.isActive,
        order: category.order,
      },
      create: {
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        isActive: category.isActive,
        order: category.order,
      },
    });
  }

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: {
        slug: tag.slug,
      },
      update: {
        name: tag.name,
      },
      create: {
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
      },
    });
  }

  await prisma.siteSettings.upsert({
    where: {
      id: 1,
    },
    update: {
      siteTitle: settings.siteTitle,
      siteDescription: settings.siteDescription,
      editorCanPublish: settings.editorCanPublish,
      commentsEnabled: settings.commentsEnabled,
      defaultLocale: settings.defaultLocale,
      defaultTheme: settings.defaultTheme,
      featureFlags: settings.featureFlags,
    },
    create: {
      id: 1,
      siteTitle: settings.siteTitle,
      siteDescription: settings.siteDescription,
      editorCanPublish: settings.editorCanPublish,
      commentsEnabled: settings.commentsEnabled,
      defaultLocale: settings.defaultLocale,
      defaultTheme: settings.defaultTheme,
      featureFlags: settings.featureFlags,
    },
  });

  console.info("[seed] upserting posts and revisions");

  for (const post of posts) {
    await prisma.post.upsert({
      where: {
        id: post.id,
      },
      update: {
        slug: post.slug,
        type: post.type,
        status: post.status,
        visibility: post.visibility,
        locale: post.locale,
        authorId: requireUserId(userIdByFixtureId, post.author.id),
        publishAt: post.publishAt ?? null,
        publishedAt: post.publishedAt ?? null,
        archivedAt: post.archivedAt ?? null,
      },
      create: {
        id: post.id,
        slug: post.slug,
        type: post.type,
        status: post.status,
        visibility: post.visibility,
        locale: post.locale,
        authorId: requireUserId(userIdByFixtureId, post.author.id),
        publishAt: post.publishAt ?? null,
        publishedAt: post.publishedAt ?? null,
        archivedAt: post.archivedAt ?? null,
      },
    });

    await upsertRevision(post.currentRevision, post.id, userIdByFixtureId);

    let publishedRevisionId: string | null = null;

    if (post.publishedRevision) {
      await upsertRevision(post.publishedRevision, post.id, userIdByFixtureId);
      publishedRevisionId = post.publishedRevision.id;
    } else if (post.status === "PUBLISHED") {
      publishedRevisionId = post.currentRevision.id;
    }

    await prisma.post.update({
      where: {
        id: post.id,
      },
      data: {
        currentRevisionId: post.currentRevision.id,
        publishedRevisionId,
      },
    });

    await prisma.postCategory.deleteMany({
      where: {
        postId: post.id,
      },
    });
    await prisma.postTag.deleteMany({
      where: {
        postId: post.id,
      },
    });

    if (post.categories.length) {
      await prisma.postCategory.createMany({
        data: post.categories.map((category) => ({
          postId: post.id,
          categoryId: category.id,
        })),
        skipDuplicates: true,
      });
    }

    if (post.tags.length) {
      await prisma.postTag.createMany({
        data: post.tags.map((tag) => ({
          postId: post.id,
          tagId: tag.id,
        })),
        skipDuplicates: true,
      });
    }
  }

  console.info("[seed] upserting comments");

  const flattenedComments = flattenComments(comments);

  for (const comment of flattenedComments) {
    await prisma.comment.upsert({
      where: {
        id: comment.id,
      },
      update: {
        postId: comment.postId,
        parentId: comment.parentId,
        authorId: comment.author ? requireUserId(userIdByFixtureId, comment.author.id) : null,
        body: comment.body,
        status: comment.status,
        createdAt: comment.createdAt,
      },
      create: {
        id: comment.id,
        postId: comment.postId,
        parentId: comment.parentId,
        authorId: comment.author ? requireUserId(userIdByFixtureId, comment.author.id) : null,
        body: comment.body,
        status: comment.status,
        createdAt: comment.createdAt,
      },
    });
  }

  console.info("[seed] refreshing aggregate community data");

  await prisma.reaction.deleteMany({
    where: {
      id: {
        startsWith: "seed-",
      },
    },
  });

  const reactionRows = [
    ...posts.flatMap((post) => expandReactionRows("post", post.id, post.reactions)),
    ...flattenedComments.flatMap((comment) =>
      expandReactionRows("comment", comment.id, comment.reactions),
    ),
  ];
  await createInBatches(
    reactionRows,
    async (batch) =>
      prisma.reaction.createMany({
        data: batch,
        skipDuplicates: true,
      }),
    1000,
  );

  await prisma.postView.deleteMany({
    where: {
      sessionHash: {
        startsWith: "seed:",
      },
    },
  });

  const viewRows = posts.flatMap((post) =>
    Array.from({ length: post.viewCount }, (_, index) => ({
      id: `seed-view-${post.id}-${index + 1}`,
      postId: post.id,
      sessionHash: `seed:${post.id}:${index + 1}`,
      ipHash: null,
      userId: null,
    })),
  );
  await createInBatches(
    viewRows,
    async (batch) =>
      prisma.postView.createMany({
        data: batch,
        skipDuplicates: true,
      }),
    1000,
  );

  console.info("[seed] upserting workflow records");

  for (const request of draftRequests) {
    await prisma.draftRequest.upsert({
      where: {
        id: request.id,
      },
      update: {
        requesterId: requireUserId(userIdByFixtureId, request.requester.id),
        title: request.title,
        details: request.details,
        status: request.status,
        reviewerId: request.reviewer ? requireUserId(userIdByFixtureId, request.reviewer.id) : null,
        reviewNote: request.reviewNote ?? null,
        createdAt: request.createdAt,
      },
      create: {
        id: request.id,
        requesterId: requireUserId(userIdByFixtureId, request.requester.id),
        title: request.title,
        details: request.details,
        status: request.status,
        reviewerId: request.reviewer ? requireUserId(userIdByFixtureId, request.reviewer.id) : null,
        reviewNote: request.reviewNote ?? null,
        createdAt: request.createdAt,
      },
    });
  }

  for (const request of editRequests) {
    await prisma.postEditRequest.upsert({
      where: {
        id: request.id,
      },
      update: {
        postId: request.post.id,
        requesterId: requireUserId(userIdByFixtureId, request.requester.id),
        status: request.status,
        message: request.message,
        suggestedHtml: request.suggestedHtml ?? null,
        reviewerId: request.reviewer ? requireUserId(userIdByFixtureId, request.reviewer.id) : null,
        reviewNote: request.reviewNote ?? null,
        createdAt: request.createdAt,
        updatedAt: request.createdAt,
      },
      create: {
        id: request.id,
        postId: request.post.id,
        requesterId: requireUserId(userIdByFixtureId, request.requester.id),
        status: request.status,
        message: request.message,
        suggestedHtml: request.suggestedHtml ?? null,
        reviewerId: request.reviewer ? requireUserId(userIdByFixtureId, request.reviewer.id) : null,
        reviewNote: request.reviewNote ?? null,
        createdAt: request.createdAt,
        updatedAt: request.createdAt,
      },
    });
  }

  for (const review of revisionReviews) {
    await prisma.revisionReview.upsert({
      where: {
        id: review.id,
      },
      update: {
        revisionId: review.revisionId,
        reviewerId: requireUserId(userIdByFixtureId, review.reviewer.id),
        decision: review.decision,
        notes: review.notes ?? null,
        createdAt: review.createdAt,
      },
      create: {
        id: review.id,
        revisionId: review.revisionId,
        reviewerId: requireUserId(userIdByFixtureId, review.reviewer.id),
        decision: review.decision,
        notes: review.notes ?? null,
        createdAt: review.createdAt,
      },
    });
  }

  for (const entry of editorialSnapshot.auditLog) {
    await prisma.auditLog.upsert({
      where: {
        id: entry.id,
      },
      update: {
        action: entry.action,
        actorId: entry.actor ? requireUserId(userIdByFixtureId, entry.actor.id) : null,
        postId: entry.post?.id ?? null,
        meta: entry.meta ?? undefined,
        createdAt: entry.createdAt,
      },
      create: {
        id: entry.id,
        action: entry.action,
        actorId: entry.actor ? requireUserId(userIdByFixtureId, entry.actor.id) : null,
        postId: entry.post?.id ?? null,
        meta: entry.meta ?? undefined,
        createdAt: entry.createdAt,
      },
    });
  }

  console.info("[seed] public and admin workflow data seeded successfully");
}

async function upsertRevision(
  revision: (typeof posts)[number]["currentRevision"],
  postId: string,
  userIdByFixtureId: Map<string, string>,
) {
  await prisma.postRevision.upsert({
    where: {
      id: revision.id,
    },
    update: {
      postId,
      number: revision.number,
      kind: revision.kind,
      locale: revision.locale,
      title: revision.title,
      subtitle: revision.subtitle ?? null,
      excerpt: revision.excerpt ?? null,
      coverImageUrl: revision.coverImageUrl ?? null,
      contentHtml: revision.contentHtml,
      contentText: revision.contentText,
      youtubeUrl: revision.youtubeUrl ?? null,
      youtubeId: revision.youtubeId ?? null,
      videoDurationMinutes: revision.videoDurationMinutes ?? null,
      createdById: requireUserId(userIdByFixtureId, revision.createdBy.id),
      createdAt: revision.createdAt,
    },
    create: {
      id: revision.id,
      postId,
      number: revision.number,
      kind: revision.kind,
      locale: revision.locale,
      title: revision.title,
      subtitle: revision.subtitle ?? null,
      excerpt: revision.excerpt ?? null,
      coverImageUrl: revision.coverImageUrl ?? null,
      contentHtml: revision.contentHtml,
      contentText: revision.contentText,
      youtubeUrl: revision.youtubeUrl ?? null,
      youtubeId: revision.youtubeId ?? null,
      videoDurationMinutes: revision.videoDurationMinutes ?? null,
      createdById: requireUserId(userIdByFixtureId, revision.createdBy.id),
      createdAt: revision.createdAt,
    },
  });

  await prisma.revisionAttachment.deleteMany({
    where: {
      revisionId: revision.id,
    },
  });

  for (const attachment of revision.attachments) {
    await prisma.attachment.upsert({
      where: {
        id: attachment.id,
      },
      update: {
        label: attachment.label,
        type: attachment.type,
        url: attachment.url,
        storage: "LOCAL",
      },
      create: {
        id: attachment.id,
        label: attachment.label,
        type: attachment.type,
        url: attachment.url,
        storage: "LOCAL",
      },
    });
  }

  if (revision.attachments.length) {
    await prisma.revisionAttachment.createMany({
      data: revision.attachments.map((attachment) => ({
        revisionId: revision.id,
        attachmentId: attachment.id,
      })),
      skipDuplicates: true,
    });
  }
}

function collectUsers() {
  const users = new Map<string, FlattenedComment["author"]>();

  for (const post of posts) {
    users.set(post.author.id, post.author);
    users.set(post.currentRevision.createdBy.id, post.currentRevision.createdBy);

    if (post.publishedRevision) {
      users.set(post.publishedRevision.createdBy.id, post.publishedRevision.createdBy);
    }
  }

  for (const comment of flattenComments(comments)) {
    if (comment.author) {
      users.set(comment.author.id, comment.author);
    }
  }

  for (const request of draftRequests) {
    users.set(request.requester.id, request.requester);

    if (request.reviewer) {
      users.set(request.reviewer.id, request.reviewer);
    }
  }

  for (const request of editRequests) {
    users.set(request.requester.id, request.requester);

    if (request.reviewer) {
      users.set(request.reviewer.id, request.reviewer);
    }
  }

  for (const review of revisionReviews) {
    users.set(review.reviewer.id, review.reviewer);
  }

  for (const entry of editorialSnapshot.auditLog) {
    if (entry.actor) {
      users.set(entry.actor.id, entry.actor);
    }
  }

  return [...users.values()].filter(Boolean) as NonNullable<FlattenedComment["author"]>[];
}

function flattenComments(items: typeof comments, parentId: string | null = null): FlattenedComment[] {
  const flattened: FlattenedComment[] = [];

  for (const comment of items) {
    flattened.push({
      id: comment.id,
      postId: comment.postId,
      parentId,
      body: comment.body,
      createdAt: comment.createdAt,
      status: comment.status,
      author: comment.author,
      reactions: comment.reactions,
    });
    flattened.push(...flattenComments(comment.replies, comment.id));
  }

  return flattened;
}

function expandReactionRows(
  ownerType: "post" | "comment",
  ownerId: string,
  reactions: Record<"LIKE" | "LOVE" | "INSIGHTFUL" | "DISAGREE", number>,
) {
  const reactionTypes = ["LIKE", "LOVE", "INSIGHTFUL", "DISAGREE"] as const;

  return reactionTypes.flatMap((type) =>
    Array.from({ length: reactions[type] }, (_, index) => ({
      id: `seed-${ownerType}-reaction-${ownerId}-${type}-${index + 1}`,
      type,
      userId: null,
      postId: ownerType === "post" ? ownerId : null,
      commentId: ownerType === "comment" ? ownerId : null,
    })),
  );
}

async function createInBatches<T>(
  rows: T[],
  handler: (batch: T[]) => Promise<unknown>,
  batchSize: number,
) {
  for (let index = 0; index < rows.length; index += batchSize) {
    await handler(rows.slice(index, index + batchSize));
  }
}

function requireUserId(userIdByFixtureId: Map<string, string>, fixtureId: string) {
  const userId = userIdByFixtureId.get(fixtureId);

  if (!userId) {
    throw new Error(`Missing seeded user for fixture id ${fixtureId}`);
  }

  return userId;
}

function createPgPoolConfig(
  connectionString: string,
  options?: {
    rejectUnauthorized?: boolean;
  },
) {
  const url = new URL(connectionString);

  return {
    host: url.hostname,
    port: Number(url.port || 5432),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    ...(options?.rejectUnauthorized === false
      ? {
          ssl: {
            rejectUnauthorized: false,
          },
        }
      : {}),
  };
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
