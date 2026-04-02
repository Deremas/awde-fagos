import type { Prisma, SiteSettings, User } from "@prisma/client";

import { coerceFeatureFlagOverrides, resolveFeatureFlags } from "@/lib/features";
import { estimateReadingTime } from "@/lib/content";
import type {
  AttachmentRecord,
  CommentRecord,
  PostRecord,
  ReactionSummary,
  ReactionType,
  RevisionRecord,
  SiteSettingsRecord,
  ThemePreference,
  UserRecord,
} from "@/lib/types";

const reactionTypes: ReactionType[] = ["LIKE", "LOVE", "INSIGHTFUL", "DISAGREE"];

export const publicPostInclude = {
  author: true,
  categories: {
    include: {
      category: true,
    },
  },
  tags: {
    include: {
      tag: true,
    },
  },
  currentRevision: {
    include: {
      createdBy: true,
      attachments: {
        include: {
          attachment: true,
        },
      },
    },
  },
  publishedRevision: {
    include: {
      createdBy: true,
      attachments: {
        include: {
          attachment: true,
        },
      },
    },
  },
} satisfies Prisma.PostInclude;

export const publicCommentInclude = {
  author: true,
} satisfies Prisma.CommentInclude;

export type DbPostRecord = Prisma.PostGetPayload<{
  include: typeof publicPostInclude;
}>;

export type DbCommentRecord = Prisma.CommentGetPayload<{
  include: typeof publicCommentInclude;
}>;

type DbRevisionRecord = NonNullable<DbPostRecord["currentRevision"]>;
type GroupedReactionRow = {
  type: string;
  _count: {
    _all: number;
  };
  postId?: string | null;
  commentId?: string | null;
};

export function createReactionSummary(): ReactionSummary {
  return {
    LIKE: 0,
    LOVE: 0,
    INSIGHTFUL: 0,
    DISAGREE: 0,
  };
}

export function buildReactionSummaryMap(
  rows: GroupedReactionRow[],
  key: "postId" | "commentId",
) {
  const summaryByOwner = new Map<string, ReactionSummary>();

  for (const row of rows) {
    const ownerId = row[key];

    if (!ownerId) {
      continue;
    }

    const summary = summaryByOwner.get(ownerId) ?? createReactionSummary();

    if (reactionTypes.includes(row.type as ReactionType)) {
      summary[row.type as ReactionType] += row._count._all;
    }

    summaryByOwner.set(ownerId, summary);
  }

  return summaryByOwner;
}

export function buildCountMap(
  rows: Array<{
    postId: string;
    _count: {
      _all: number;
    };
  }>,
) {
  return new Map(rows.map((row) => [row.postId, row._count._all]));
}

export function mapDbUser(user?: User | null): UserRecord | undefined {
  if (!user) {
    return undefined;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    canCreateDraft: user.canCreateDraft,
    showRoleBadge: user.showRoleBadge,
    preferredLocale: user.preferredLocale,
    preferredTheme: normalizeTheme(user.preferredTheme),
    isMember: user.isMember,
    bio: user.bio,
  };
}

export function mapDbSiteSettings(settings: SiteSettings): SiteSettingsRecord {
  return {
    siteTitle: settings.siteTitle,
    siteDescription: settings.siteDescription,
    editorCanPublish: settings.editorCanPublish,
    commentsEnabled: settings.commentsEnabled,
    defaultLocale: settings.defaultLocale,
    defaultTheme: normalizeTheme(settings.defaultTheme),
    featureFlags: resolveFeatureFlags(coerceFeatureFlagOverrides(settings.featureFlags)),
  };
}

export function mapDbPost(
  post: DbPostRecord,
  options: {
    reactionSummaryByPostId: Map<string, ReactionSummary>;
    viewCountByPostId: Map<string, number>;
  },
): PostRecord | null {
  if (!post.currentRevision) {
    return null;
  }

  return {
    id: post.id,
    slug: post.slug,
    type: post.type,
    status: post.status,
    visibility: post.visibility,
    locale: post.locale,
    publishAt: post.publishAt ?? undefined,
    publishedAt: post.publishedAt ?? undefined,
    archivedAt: post.archivedAt ?? undefined,
    author: mapDbUser(post.author)!,
    categories: post.categories.map(({ category }) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      isActive: category.isActive,
      order: category.order,
    })),
    tags: post.tags.map(({ tag }) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
    })),
    currentRevision: mapDbRevision(post.currentRevision),
    publishedRevision: post.publishedRevision ? mapDbRevision(post.publishedRevision) : undefined,
    reactions: options.reactionSummaryByPostId.get(post.id) ?? createReactionSummary(),
    viewCount: options.viewCountByPostId.get(post.id) ?? 0,
    readingTime: estimateReadingTime(post.currentRevision.contentText ?? ""),
  };
}

export function mapDbCommentTree(
  rows: DbCommentRecord[],
  reactionSummaryByCommentId: Map<string, ReactionSummary>,
) {
  type CommentNode = CommentRecord & {
    parentId: string | null;
  };

  const nodes = rows
    .map<CommentNode>((row) => ({
      ...mapDbComment(row, reactionSummaryByCommentId.get(row.id) ?? createReactionSummary()),
      replies: [],
      parentId: row.parentId ?? null,
    }))
    .sort((left, right) => left.createdAt.getTime() - right.createdAt.getTime());

  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  const roots: CommentNode[] = [];

  for (const node of nodes) {
    if (node.parentId && nodesById.has(node.parentId)) {
      nodesById.get(node.parentId)!.replies.push(node);
      continue;
    }

    roots.push(node);
  }

  roots.sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime());

  return roots.map(stripCommentNodeParentId);
}

export function mapDbComment(
  row: DbCommentRecord,
  reactions: ReactionSummary,
): CommentRecord {
  return {
    id: row.id,
    postId: row.postId,
    author: mapDbUser(row.author),
    body: row.body,
    createdAt: row.createdAt,
    status: row.status,
    reactions,
    replies: [],
  };
}

function mapDbRevision(revision: DbRevisionRecord): RevisionRecord {
  return {
    id: revision.id,
    number: revision.number,
    kind: revision.kind,
    locale: revision.locale,
    title: revision.title,
    subtitle: revision.subtitle ?? undefined,
    excerpt: revision.excerpt ?? undefined,
    coverImageUrl: revision.coverImageUrl ?? undefined,
    contentHtml: revision.contentHtml ?? "",
    contentText: revision.contentText ?? "",
    youtubeUrl: revision.youtubeUrl ?? undefined,
    youtubeId: revision.youtubeId ?? undefined,
    videoDurationMinutes: revision.videoDurationMinutes ?? undefined,
    createdBy: mapDbUser(revision.createdBy)!,
    createdAt: revision.createdAt,
    attachments: revision.attachments.map(({ attachment }) => mapDbAttachment(attachment)),
  };
}

function mapDbAttachment(attachment: DbRevisionRecord["attachments"][number]["attachment"]): AttachmentRecord {
  return {
    id: attachment.id,
    label: attachment.label,
    type: attachment.type,
    url: attachment.url,
  };
}

function stripCommentNodeParentId(node: CommentRecord & { parentId: string | null }): CommentRecord {
  return {
    id: node.id,
    postId: node.postId,
    author: node.author,
    body: node.body,
    createdAt: node.createdAt,
    status: node.status,
    reactions: node.reactions,
    replies: node.replies.map((reply) =>
      stripCommentNodeParentId(reply as CommentRecord & { parentId: string | null }),
    ),
  };
}

function normalizeTheme(value?: string | null): ThemePreference {
  return value === "dark" ? "dark" : "light";
}
