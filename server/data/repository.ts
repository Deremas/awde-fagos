import { cache } from "react";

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
import { filterPublicPostsByFeatures, isPublicPostEnabled } from "@/lib/features";
import {
  formatPostConsumption,
  formatPostPublishedDate,
} from "@/lib/post-metrics";
import type {
  AdminSnapshot,
  PublicSearchResults,
  PostRecord,
  PostType,
  ReactionType,
  SearchOverlayData,
  SearchPreviewRecord,
  SearchTagPreviewRecord,
  SiteSettingsRecord,
} from "@/lib/types";
import { sortByDateDesc } from "@/lib/utils";
import {
  adminAuditLogInclude,
  adminDraftRequestInclude,
  adminEditRequestInclude,
  adminRevisionReviewInclude,
  mapDbAuditLog,
  mapDbDraftRequest,
  mapDbEditRequest,
  mapDbRevisionReview,
} from "@/server/data/admin-records";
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
  const settings = await getPublicSiteSettings();

  if (dbPosts.length) {
    return filterPublicPostsByFeatures(dbPosts, settings.featureFlags);
  }

  return filterPublicPostsByFeatures(
    sortByDateDesc(
    fixturePosts.filter((post) => post.status === "PUBLISHED"),
    (post) => post.publishedAt ?? post.currentRevision.createdAt,
    ),
    settings.featureFlags,
  );
}

export async function getPostsByType(type: PostType): Promise<PostRecord[]> {
  return (await getPublishedPosts()).filter((post) => post.type === type);
}

export async function getPostBySlug(slug: string) {
  const dbPost = await getPostBySlugFromDb(slug).catch(() => null);
  const settings = await getPublicSiteSettings();

  if (dbPost) {
    return isPublicPostEnabled(dbPost, settings.featureFlags) ? dbPost : null;
  }

  const fixturePost = fixturePosts.find((post) => post.slug === slug && post.status === "PUBLISHED");

  if (!fixturePost) {
    return null;
  }

  return isPublicPostEnabled(fixturePost, settings.featureFlags) ? fixturePost : null;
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
  const settings = await getPublicSiteSettings();

  if (dbCategory) {
    return {
      ...dbCategory,
      posts: filterPublicPostsByFeatures(dbCategory.posts, settings.featureFlags),
    };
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
  const settings = await getPublicSiteSettings();

  if (dbTag) {
    return {
      ...dbTag,
      posts: filterPublicPostsByFeatures(dbTag.posts, settings.featureFlags),
    };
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
  const settings = await getPublicSiteSettings();

  if (dbResults.length) {
    return filterPublicPostsByFeatures(dbResults, settings.featureFlags);
  }

  return filterPublicPostsByFeatures(await getPublishedPosts(), settings.featureFlags).filter((post) => {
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

export async function getSearchOverlayData(): Promise<SearchOverlayData> {
  const posts = await getPublishedPosts();

  return {
    popularPosts: [...posts]
      .sort((left, right) => right.viewCount - left.viewCount)
      .slice(0, 4)
      .map(buildSearchPreview),
    popularTags: buildTagPreviews(posts).slice(0, 6),
  };
}

export async function searchPublicContent(query: string): Promise<PublicSearchResults> {
  const normalized = query.trim();

  if (!normalized) {
    return {
      query: "",
      articles: [],
      videos: [],
      tags: [],
    };
  }

  const posts = await searchPublicPosts(normalized);
  const lowered = normalized.toLowerCase();

  return {
    query: normalized,
    articles: posts.filter((post) => post.type !== "VIDEO").slice(0, 6).map(buildSearchPreview),
    videos: posts.filter((post) => post.type === "VIDEO").slice(0, 6).map(buildSearchPreview),
    tags: buildTagPreviews(posts)
      .filter((tag) => tag.name.toLowerCase().includes(lowered) || tag.slug.includes(lowered))
      .slice(0, 6),
  };
}

export const getPublicSiteSettings = cache(async (): Promise<SiteSettingsRecord> => {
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
});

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

function buildSearchPreview(post: PostRecord): SearchPreviewRecord {
  return {
    id: post.id,
    slug: post.slug,
    type: post.type,
    title: post.currentRevision.title,
    excerpt: post.currentRevision.subtitle ?? post.currentRevision.excerpt,
    authorName: post.author.name,
    publishedLabel: formatPostPublishedDate(post, post.locale),
    consumptionLabel: formatPostConsumption(post, post.locale),
    categories: post.categories.slice(0, 2).map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
    })),
  };
}

function buildTagPreviews(posts: PostRecord[]): SearchTagPreviewRecord[] {
  const counts = new Map<string, SearchTagPreviewRecord>();

  for (const post of posts) {
    for (const tag of post.tags) {
      const existing = counts.get(tag.slug);

      if (existing) {
        existing.count += 1;
        continue;
      }

      counts.set(tag.slug, {
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
        count: 1,
      });
    }
  }

  return [...counts.values()].sort((left, right) => {
    if (right.count !== left.count) {
      return right.count - left.count;
    }

    return left.name.localeCompare(right.name);
  });
}

export const getAdminSnapshot = cache(async (): Promise<AdminSnapshot> => {
  const dbSnapshot = await getAdminSnapshotFromDb().catch(() => null);

  if (dbSnapshot) {
    return dbSnapshot;
  }

  return editorialSnapshot;
});

export const getAdminMetrics = cache(async () => {
  const snapshot = await getAdminSnapshot();
  const allPosts = snapshot.posts;

  return {
    totalPosts: allPosts.length,
    pendingReview: allPosts.filter((post) => post.status === "IN_REVIEW").length,
    scheduled: allPosts.filter((post) => post.status === "SCHEDULED").length,
    published: allPosts.filter((post) => post.status === "PUBLISHED").length,
    archived: allPosts.filter((post) => post.status === "ARCHIVED").length,
    pendingDraftRequests: snapshot.draftRequests.filter((request) => request.status === "PENDING").length,
    pendingEditRequests: snapshot.editRequests.filter((request) => request.status === "PENDING").length,
  };
});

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

async function getAdminSnapshotFromDb(): Promise<AdminSnapshot | null> {
  if (!prisma) {
    return null;
  }

  const [
    dbPosts,
    dbComments,
    dbDraftRequests,
    dbEditRequests,
    dbRevisionReviews,
    dbUsers,
    dbAuditLog,
    dbSettings,
    dbCategories,
    dbTags,
  ] = await Promise.all([
    prisma.post.findMany({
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
    prisma.comment.findMany({
      include: publicCommentInclude,
      orderBy: {
        createdAt: "asc",
      },
    }),
    prisma.draftRequest.findMany({
      include: adminDraftRequestInclude,
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.postEditRequest.findMany({
      include: adminEditRequestInclude,
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.revisionReview.findMany({
      include: adminRevisionReviewInclude,
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.user.findMany({
      orderBy: [
        {
          role: "desc",
        },
        {
          createdAt: "desc",
        },
      ],
    }),
    prisma.auditLog.findMany({
      include: adminAuditLogInclude,
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.siteSettings.findUnique({
      where: {
        id: 1,
      },
    }),
    prisma.category.findMany({
      orderBy: [
        {
          order: "asc",
        },
        {
          name: "asc",
        },
      ],
    }),
    prisma.tag.findMany({
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  const posts = await mapDbPostsWithCounts(dbPosts);
  const postById = new Map(posts.map((post) => [post.id, post]));

  const commentIds = dbComments.map((row) => row.id);
  const commentReactionRows = commentIds.length
    ? await prisma.reaction.groupBy({
        by: ["commentId", "type"],
        where: {
          commentId: {
            in: commentIds,
          },
        },
        _count: {
          _all: true,
        },
      })
    : [];

  return {
    posts,
    draftRequests: dbDraftRequests.map(mapDbDraftRequest),
    editRequests: dbEditRequests
      .map((row) => mapDbEditRequest(row, postById))
      .filter((row): row is NonNullable<typeof row> => row !== null),
    comments: mapDbCommentTree(
      dbComments,
      buildReactionSummaryMap(commentReactionRows, "commentId"),
    ),
    revisionReviews: dbRevisionReviews.map(mapDbRevisionReview),
    users: dbUsers.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      canCreateDraft: user.canCreateDraft,
      showRoleBadge: user.showRoleBadge,
      preferredLocale: user.preferredLocale,
      preferredTheme: user.preferredTheme === "dark" ? "dark" : "light",
      isMember: user.isMember,
      bio: user.bio,
    })),
    auditLog: dbAuditLog.map((row) => mapDbAuditLog(row, postById)),
    settings: dbSettings ? mapDbSiteSettings(dbSettings) : fixtureSettings,
    categories: dbCategories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      isActive: category.isActive,
      order: category.order,
    })),
    tags: dbTags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
    })),
  };
}
