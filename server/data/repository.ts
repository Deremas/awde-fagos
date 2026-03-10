import {
  categories as fixtureCategories,
  comments as fixtureComments,
  draftRequests,
  editorialSnapshot,
  editRequests,
  posts as fixturePosts,
  settings as fixtureSettings,
  tags as fixtureTags,
} from "@/data/editorial-fixtures";
import { prisma } from "@/lib/prisma";
import type { PostRecord, PostType, ReactionType, SiteSettingsRecord } from "@/lib/types";
import { sortByDateDesc } from "@/lib/utils";
import {
  buildCountMap,
  buildReactionSummaryMap,
  createReactionSummary,
  mapDbCommentTree,
  mapDbPost,
  mapDbSiteSettings,
  publicCommentInclude,
  publicPostInclude,
  type DbPostRecord,
} from "@/server/data/public-records";

export async function getHomePageData() {
  const [published, categories, settings] = await Promise.all([
    getPublishedPosts(),
    getActiveCategories(),
    getPublicSiteSettings(),
  ]);
  const featured = sortByDateDesc(
    published,
    (post) => post.publishedAt ?? post.currentRevision.createdAt,
  )[0];

  return {
    featured,
    latestWritings: published.filter((post) => post.type !== "VIDEO").slice(0, 4),
    latestVideos: published.filter((post) => post.type === "VIDEO").slice(0, 3),
    categories: categories.slice(0, 6),
    topDiscussions: await getTopDiscussions(published),
    settings,
  };
}

export async function getPublishedPosts(): Promise<PostRecord[]> {
  const dbPosts = await getPublishedPostsFromDb().catch(() => []);

  if (dbPosts.length) {
    return dbPosts;
  }

  return sortByDateDesc(
    fixturePosts.filter((post) => post.status === "PUBLISHED"),
    (post) => post.publishedAt ?? post.currentRevision.createdAt,
  );
}

export async function getPostsByType(type: PostType): Promise<PostRecord[]> {
  return (await getPublishedPosts()).filter((post) => post.type === type);
}

export async function getPostBySlug(slug: string) {
  const dbPost = await getPostBySlugFromDb(slug).catch(() => null);

  if (dbPost) {
    return dbPost;
  }

  return fixturePosts.find((post) => post.slug === slug && post.status === "PUBLISHED");
}

export async function getCommentsForPost(postId: string) {
  const dbComments = await getCommentsForPostFromDb(postId).catch(() => []);

  if (dbComments.length) {
    return dbComments;
  }

  return fixtureComments.filter((comment) => comment.postId === postId);
}

export async function getCategoryBySlug(slug: string) {
  const dbCategory = await getCategoryBySlugFromDb(slug).catch(() => null);

  if (dbCategory) {
    return dbCategory;
  }

  const category = fixtureCategories.find((item) => item.slug === slug);

  if (!category) {
    return null;
  }

  return {
    category,
    posts: (await getPublishedPosts()).filter((post) =>
      post.categories.some((item) => item.slug === slug),
    ),
  };
}

export async function getTagBySlug(slug: string) {
  const dbTag = await getTagBySlugFromDb(slug).catch(() => null);

  if (dbTag) {
    return dbTag;
  }

  const tag = fixtureTags.find((item) => item.slug === slug);

  if (!tag) {
    return null;
  }

  return {
    tag,
    posts: (await getPublishedPosts()).filter((post) =>
      post.tags.some((item) => item.slug === slug),
    ),
  };
}

export async function searchPublicPosts(query: string) {
  const normalized = query.trim();

  if (!normalized) {
    return [];
  }

  const dbResults = await searchPublicPostsFromDb(normalized).catch(() => []);

  if (dbResults.length) {
    return dbResults;
  }

  return (await getPublishedPosts()).filter((post) => {
    const haystack = [
      post.currentRevision.title,
      post.currentRevision.subtitle,
      post.currentRevision.excerpt,
      post.currentRevision.contentText,
      ...post.categories.map((category) => category.name),
      ...post.tags.map((tag) => tag.name),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalized.toLowerCase());
  });
}

export async function getPublicSiteSettings(): Promise<SiteSettingsRecord> {
  if (prisma) {
    const dbSettings = await prisma.siteSettings.findUnique({
      where: {
        id: 1,
      },
    }).catch(() => null);

    if (dbSettings) {
      return mapDbSiteSettings(dbSettings);
    }
  }

  return fixtureSettings;
}

export async function getViewerReactionForPost(postId: string, userId?: string | null): Promise<ReactionType | null> {
  if (!prisma || !userId) {
    return null;
  }

  const reaction = await prisma.reaction.findUnique({
    where: {
      userId_postId: {
        userId,
        postId,
      },
    },
    select: {
      type: true,
    },
  }).catch(() => null);

  return reaction?.type ?? null;
}

export async function getAdminSnapshot() {
  return editorialSnapshot;
}

export async function getAdminMetrics() {
  const allPosts = editorialSnapshot.posts;

  return {
    totalPosts: allPosts.length,
    pendingReview: allPosts.filter((post) => post.status === "IN_REVIEW").length,
    scheduled: allPosts.filter((post) => post.status === "SCHEDULED").length,
    published: allPosts.filter((post) => post.status === "PUBLISHED").length,
    archived: allPosts.filter((post) => post.status === "ARCHIVED").length,
    pendingDraftRequests: draftRequests.filter((request) => request.status === "PENDING").length,
    pendingEditRequests: editRequests.filter((request) => request.status === "PENDING").length,
  };
}

async function getPublishedPostsFromDb(): Promise<PostRecord[]> {
  if (!prisma) {
    return [];
  }

  const dbPosts = await prisma.post.findMany({
    where: {
      status: "PUBLISHED",
      visibility: "PUBLIC",
    },
    include: publicPostInclude,
    orderBy: [
      {
        publishedAt: "desc",
      },
      {
        createdAt: "desc",
      },
    ],
  });

  return mapDbPostsWithCounts(dbPosts);
}

async function getPostBySlugFromDb(slug: string): Promise<PostRecord | null> {
  if (!prisma) {
    return null;
  }

  const dbPost = await prisma.post.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      visibility: "PUBLIC",
    },
    include: publicPostInclude,
    orderBy: {
      publishedAt: "desc",
    },
  });

  if (!dbPost) {
    return null;
  }

  const [mappedPost] = await mapDbPostsWithCounts([dbPost]);

  return mappedPost ?? null;
}

async function getCommentsForPostFromDb(postId: string) {
  if (!prisma) {
    return [];
  }

  const rows = await prisma.comment.findMany({
    where: {
      postId,
      status: "VISIBLE",
    },
    include: publicCommentInclude,
    orderBy: {
      createdAt: "asc",
    },
  });

  if (!rows.length) {
    return [];
  }

  const commentIds = rows.map((row) => row.id);
  const reactionRows = await prisma.reaction.groupBy({
    by: ["commentId", "type"],
    where: {
      commentId: {
        in: commentIds,
      },
    },
    _count: {
      _all: true,
    },
  });

  return mapDbCommentTree(rows, buildReactionSummaryMap(reactionRows, "commentId"));
}

async function getCategoryBySlugFromDb(slug: string) {
  if (!prisma) {
    return null;
  }

  const category = await prisma.category.findUnique({
    where: {
      slug,
    },
  });

  if (!category) {
    return null;
  }

  const posts = await mapDbPostsWithCounts(
    await prisma.post.findMany({
      where: {
        status: "PUBLISHED",
        visibility: "PUBLIC",
        categories: {
          some: {
            categoryId: category.id,
          },
        },
      },
      include: publicPostInclude,
      orderBy: [
        {
          publishedAt: "desc",
        },
        {
          createdAt: "desc",
        },
      ],
    }),
  );

  return {
    category: {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      isActive: category.isActive,
      order: category.order,
    },
    posts,
  };
}

async function getTagBySlugFromDb(slug: string) {
  if (!prisma) {
    return null;
  }

  const tag = await prisma.tag.findUnique({
    where: {
      slug,
    },
  });

  if (!tag) {
    return null;
  }

  const posts = await mapDbPostsWithCounts(
    await prisma.post.findMany({
      where: {
        status: "PUBLISHED",
        visibility: "PUBLIC",
        tags: {
          some: {
            tagId: tag.id,
          },
        },
      },
      include: publicPostInclude,
      orderBy: [
        {
          publishedAt: "desc",
        },
        {
          createdAt: "desc",
        },
      ],
    }),
  );

  return {
    tag: {
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
    },
    posts,
  };
}

async function searchPublicPostsFromDb(query: string): Promise<PostRecord[]> {
  if (!prisma) {
    return [];
  }

  const dbPosts = await prisma.post.findMany({
    where: {
      status: "PUBLISHED",
      visibility: "PUBLIC",
      OR: [
        {
          currentRevision: {
            is: {
              title: {
                contains: query,
                mode: "insensitive",
              },
            },
          },
        },
        {
          currentRevision: {
            is: {
              subtitle: {
                contains: query,
                mode: "insensitive",
              },
            },
          },
        },
        {
          currentRevision: {
            is: {
              excerpt: {
                contains: query,
                mode: "insensitive",
              },
            },
          },
        },
        {
          currentRevision: {
            is: {
              contentText: {
                contains: query,
                mode: "insensitive",
              },
            },
          },
        },
        {
          categories: {
            some: {
              category: {
                name: {
                  contains: query,
                  mode: "insensitive",
                },
              },
            },
          },
        },
        {
          tags: {
            some: {
              tag: {
                name: {
                  contains: query,
                  mode: "insensitive",
                },
              },
            },
          },
        },
      ],
    },
    include: publicPostInclude,
    orderBy: [
      {
        publishedAt: "desc",
      },
      {
        createdAt: "desc",
      },
    ],
  });

  return mapDbPostsWithCounts(dbPosts);
}

async function getActiveCategories() {
  if (prisma) {
    const dbCategories = await prisma.category.findMany({
      where: {
        isActive: true,
      },
      orderBy: [
        {
          order: "asc",
        },
        {
          name: "asc",
        },
      ],
    }).catch(() => []);

    if (dbCategories.length) {
      return dbCategories.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        isActive: category.isActive,
        order: category.order,
      }));
    }
  }

  return fixtureCategories;
}

async function getTopDiscussions(published: PostRecord[]): Promise<PostRecord[]> {
  if (!prisma || !published.length) {
    return published.slice(0, 3);
  }

  const rows = await prisma.comment.groupBy({
    by: ["postId"],
    where: {
      postId: {
        in: published.map((post) => post.id),
      },
      status: "VISIBLE",
    },
    _count: {
      _all: true,
    },
  }).catch(() => []);

  const countByPostId = buildCountMap(rows);

  return [...published]
    .sort((left, right) => {
      const commentDifference = (countByPostId.get(right.id) ?? 0) - (countByPostId.get(left.id) ?? 0);

      if (commentDifference !== 0) {
        return commentDifference;
      }

      const leftDate = left.publishedAt ?? left.currentRevision.createdAt;
      const rightDate = right.publishedAt ?? right.currentRevision.createdAt;

      return rightDate.getTime() - leftDate.getTime();
    })
    .slice(0, 3);
}

async function mapDbPostsWithCounts(dbPosts: DbPostRecord[]): Promise<PostRecord[]> {
  if (!dbPosts.length || !prisma) {
    return [];
  }

  const postIds = dbPosts.map((post) => post.id);
  const [reactionRows, viewRows] = await Promise.all([
    prisma.reaction.groupBy({
      by: ["postId", "type"],
      where: {
        postId: {
          in: postIds,
        },
      },
      _count: {
        _all: true,
      },
    }),
    prisma.postView.groupBy({
      by: ["postId"],
      where: {
        postId: {
          in: postIds,
        },
      },
      _count: {
        _all: true,
      },
    }),
  ]);

  const reactionSummaryByPostId = buildReactionSummaryMap(reactionRows, "postId");
  const viewCountByPostId = buildCountMap(viewRows);

  return dbPosts
    .map((post) =>
      mapDbPost(post, {
        reactionSummaryByPostId,
        viewCountByPostId,
      }),
    )
    .filter((post): post is PostRecord => post !== null);
}

export function getEmptyReactionSummary() {
  return createReactionSummary();
}
