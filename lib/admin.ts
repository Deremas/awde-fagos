import { getPostConsumptionMinutes, getPostPublishedAt } from "@/lib/post-metrics";
import { getRolePermissions } from "@/lib/permissions";
import type {
  AdminSnapshot,
  AuditAction,
  CommentRecord,
  CommentStatus,
  DraftRequestStatus,
  EditRequestStatus,
  LocaleCode,
  Permission,
  PostRecord,
  PostStatus,
  PostType,
  ReactionSummary,
  ReviewDecision,
  Role,
  UserRecord,
  Visibility,
} from "@/lib/types";
import { compactNumber, sortByDateDesc } from "@/lib/utils";

type ToneMeta = {
  label: string;
  className: string;
  description?: string;
};

const postStatusMeta: Record<PostStatus, ToneMeta> = {
  DRAFT: {
    label: "Draft",
    className: "border-slate-200 bg-slate-100 text-slate-800",
    description: "Editable revision that has not entered editorial review.",
  },
  IN_REVIEW: {
    label: "In Review",
    className: "border-amber-200 bg-amber-100 text-amber-900",
    description: "Waiting on editor feedback and a formal decision.",
  },
  CHANGES_REQUESTED: {
    label: "Changes Requested",
    className: "border-rose-200 bg-rose-100 text-rose-900",
    description: "Author needs to revise before the next review pass.",
  },
  APPROVED: {
    label: "Approved",
    className: "border-emerald-200 bg-emerald-100 text-emerald-900",
    description: "Editorially approved and ready for publish or scheduling.",
  },
  SCHEDULED: {
    label: "Scheduled",
    className: "border-sky-200 bg-sky-100 text-sky-900",
    description: "Queued for public release at a fixed date and time.",
  },
  PUBLISHED: {
    label: "Published",
    className: "border-teal-200 bg-teal-100 text-teal-900",
    description: "Live on the public site.",
  },
  ARCHIVED: {
    label: "Archived",
    className: "border-zinc-200 bg-zinc-100 text-zinc-800",
    description: "Removed from public circulation without destructive deletion.",
  },
};

const postTypeMeta: Record<PostType, ToneMeta> = {
  ARTICLE: {
    label: "Article",
    className: "border-indigo-200 bg-indigo-100 text-indigo-900",
    description: "Text-first long-form editorial piece.",
  },
  VIDEO: {
    label: "Video",
    className: "border-red-200 bg-red-100 text-red-900",
    description: "YouTube-led publication with editorial notes or transcript.",
  },
  DOCUMENT: {
    label: "Document",
    className: "border-orange-200 bg-orange-100 text-orange-900",
    description: "PDF-first publication with metadata and supporting copy.",
  },
};

const visibilityMeta: Record<Visibility, ToneMeta> = {
  PUBLIC: {
    label: "Public",
    className: "border-emerald-200 bg-emerald-100 text-emerald-900",
    description: "Visible to all readers.",
  },
  MEMBERS_ONLY: {
    label: "Members Only",
    className: "border-stone-200 bg-stone-100 text-stone-900",
    description: "Reserved for active members when membership gates are enabled.",
  },
};

const localeMeta: Record<LocaleCode, ToneMeta> = {
  am: {
    label: "AM",
    className: "border-amber-200 bg-amber-100 text-amber-900",
    description: "Primary Amharic editorial flow.",
  },
  en: {
    label: "EN",
    className: "border-blue-200 bg-blue-100 text-blue-900",
    description: "Secondary English publication flow.",
  },
};

const roleMeta: Record<Role, ToneMeta> = {
  USER: {
    label: "User",
    className: "border-slate-200 bg-slate-100 text-slate-800",
    description: "Registered reader who can participate publicly.",
  },
  MEMBER: {
    label: "Member",
    className: "border-cyan-200 bg-cyan-100 text-cyan-900",
    description: "Membership-ready account with restricted-access potential.",
  },
  AUTHOR: {
    label: "Author",
    className: "border-violet-200 bg-violet-100 text-violet-900",
    description: "Can create drafts and work through review.",
  },
  EDITOR: {
    label: "Editor",
    className: "border-lime-200 bg-lime-100 text-lime-900",
    description: "Can review and approve content based on site policy.",
  },
  ADMIN: {
    label: "Admin",
    className: "border-fuchsia-200 bg-fuchsia-100 text-fuchsia-900",
    description: "Full operational control across content, users, and settings.",
  },
};

const draftRequestStatusMeta: Record<DraftRequestStatus, ToneMeta> = {
  PENDING: {
    label: "Pending",
    className: "border-amber-200 bg-amber-100 text-amber-900",
    description: "Awaiting editorial approval or rejection.",
  },
  APPROVED: {
    label: "Approved",
    className: "border-emerald-200 bg-emerald-100 text-emerald-900",
    description: "Creator can now open drafts or has been elevated.",
  },
  REJECTED: {
    label: "Rejected",
    className: "border-rose-200 bg-rose-100 text-rose-900",
    description: "Request was declined and the history remains visible.",
  },
};

const editRequestStatusMeta: Record<EditRequestStatus, ToneMeta> = {
  PENDING: {
    label: "Pending",
    className: "border-amber-200 bg-amber-100 text-amber-900",
    description: "Waiting for editorial review.",
  },
  APPROVED: {
    label: "Approved",
    className: "border-emerald-200 bg-emerald-100 text-emerald-900",
    description: "Approved for a new revision or replacement publish flow.",
  },
  REJECTED: {
    label: "Rejected",
    className: "border-rose-200 bg-rose-100 text-rose-900",
    description: "Denied while preserving the request trail.",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "border-zinc-200 bg-zinc-100 text-zinc-800",
    description: "Withdrawn or closed without approval.",
  },
};

const commentStatusMeta: Record<CommentStatus, ToneMeta> = {
  VISIBLE: {
    label: "Visible",
    className: "border-emerald-200 bg-emerald-100 text-emerald-900",
    description: "Publicly visible on the post.",
  },
  HIDDEN: {
    label: "Hidden",
    className: "border-amber-200 bg-amber-100 text-amber-900",
    description: "Removed from public view while still retained.",
  },
  DELETED: {
    label: "Deleted",
    className: "border-rose-200 bg-rose-100 text-rose-900",
    description: "Soft-deleted for moderation or policy reasons.",
  },
};

const reviewDecisionMeta: Record<ReviewDecision, ToneMeta> = {
  COMMENTED: {
    label: "Commented",
    className: "border-slate-200 bg-slate-100 text-slate-800",
    description: "Review left guidance without a blocking decision.",
  },
  CHANGES_REQUESTED: {
    label: "Changes Requested",
    className: "border-rose-200 bg-rose-100 text-rose-900",
    description: "Revision needs more work before approval.",
  },
  APPROVED: {
    label: "Approved",
    className: "border-emerald-200 bg-emerald-100 text-emerald-900",
    description: "Revision is editorially approved.",
  },
};

const permissionMeta: Record<Permission, ToneMeta> = {
  VIEW_REVIEW_QUEUE_ALL: {
    label: "Review Queue",
    className: "border-amber-200 bg-amber-100 text-amber-900",
  },
  VIEW_ALL_POSTS_IN_ADMIN: {
    label: "All Posts",
    className: "border-indigo-200 bg-indigo-100 text-indigo-900",
  },
  MANAGE_USERS: {
    label: "Users",
    className: "border-fuchsia-200 bg-fuchsia-100 text-fuchsia-900",
  },
  MANAGE_CATEGORIES: {
    label: "Categories",
    className: "border-emerald-200 bg-emerald-100 text-emerald-900",
  },
  MANAGE_TAGS: {
    label: "Tags",
    className: "border-cyan-200 bg-cyan-100 text-cyan-900",
  },
  PUBLISH_POSTS: {
    label: "Publish",
    className: "border-teal-200 bg-teal-100 text-teal-900",
  },
};

const auditActionLabels: Record<AuditAction, string> = {
  USER_ROLE_CHANGED: "User role updated",
  USER_PERMISSION_CHANGED: "User permissions changed",
  USER_CAN_CREATE_DRAFT_CHANGED: "Draft creation access changed",
  USER_SHOW_ROLE_BADGE_CHANGED: "Comment role badge visibility changed",
  POST_CREATED: "Post created",
  POST_STATUS_CHANGED: "Post status changed",
  POST_PUBLISHED: "Post published",
  POST_SCHEDULED: "Post scheduled",
  POST_ARCHIVED: "Post archived",
  REVISION_CREATED: "Revision created",
  REVISION_REVIEWED: "Revision reviewed",
  REVISION_APPROVED: "Revision approved",
  EDIT_REQUEST_CREATED: "Edit request opened",
  EDIT_REQUEST_APPROVED: "Edit request approved",
  EDIT_REQUEST_REJECTED: "Edit request rejected",
  COMMENT_MODERATED: "Comment moderated",
};

export interface FlattenedCommentRecord {
  comment: CommentRecord;
  depth: number;
  replyCount: number;
  threadSize: number;
  totalReactions: number;
}

export function getPostStatusMeta(status: PostStatus) {
  return postStatusMeta[status];
}

export function getPostTypeMeta(type: PostType) {
  return postTypeMeta[type];
}

export function getVisibilityMeta(visibility: Visibility) {
  return visibilityMeta[visibility];
}

export function getLocaleMeta(locale: LocaleCode) {
  return localeMeta[locale];
}

export function getRoleMeta(role: Role) {
  return roleMeta[role];
}

export function getDraftRequestStatusMeta(status: DraftRequestStatus) {
  return draftRequestStatusMeta[status];
}

export function getEditRequestStatusMeta(status: EditRequestStatus) {
  return editRequestStatusMeta[status];
}

export function getCommentStatusMeta(status: CommentStatus) {
  return commentStatusMeta[status];
}

export function getReviewDecisionMeta(decision: ReviewDecision) {
  return reviewDecisionMeta[decision];
}

export function getPermissionMeta(permission: Permission) {
  return permissionMeta[permission];
}

export function getAuditActionLabel(action: AuditAction) {
  return auditActionLabels[action];
}

export function getTotalReactions(summary: ReactionSummary) {
  return Object.values(summary).reduce((total, count) => total + count, 0);
}

export function getCommentThreadSize(comment: CommentRecord): number {
  return 1 + comment.replies.reduce((total, reply) => total + getCommentThreadSize(reply), 0);
}

export function getCommentCount(comments: CommentRecord[]) {
  return comments.reduce((total, comment) => total + getCommentThreadSize(comment), 0);
}

export function scopeAdminSnapshot(
  snapshot: AdminSnapshot,
  actor?: Pick<UserRecord, "id" | "role"> | null,
) {
  if (!actor || actor.role === "EDITOR" || actor.role === "ADMIN") {
    return snapshot;
  }

  const posts = snapshot.posts.filter((post) => post.author.id === actor.id);
  const postIds = new Set(posts.map((post) => post.id));
  const revisionIds = new Set(
    posts.flatMap((post) =>
      [post.currentRevision.id, post.publishedRevision?.id].filter((value): value is string => Boolean(value)),
    ),
  );

  return {
    ...snapshot,
    posts,
    draftRequests: snapshot.draftRequests.filter((request) => request.requester.id === actor.id),
    editRequests: snapshot.editRequests.filter(
      (request) => request.requester.id === actor.id || postIds.has(request.post.id),
    ),
    comments: snapshot.comments.filter((comment) => postIds.has(comment.postId)),
    revisionReviews: snapshot.revisionReviews.filter((review) => revisionIds.has(review.revisionId)),
    users: snapshot.users.filter((user) => user.id === actor.id),
    auditLog: snapshot.auditLog.filter(
      (entry) => entry.actor?.id === actor.id || (entry.post ? postIds.has(entry.post.id) : false),
    ),
  };
}

export function getDashboardMetrics(snapshot: AdminSnapshot) {
  return {
    totalPosts: snapshot.posts.length,
    pendingReview: snapshot.posts.filter(
      (post) => post.status === "IN_REVIEW" || post.status === "CHANGES_REQUESTED",
    ).length,
    pendingDraftRequests: snapshot.draftRequests.filter((request) => request.status === "PENDING").length,
    pendingEditRequests: snapshot.editRequests.filter((request) => request.status === "PENDING").length,
    scheduled: snapshot.posts.filter((post) => post.status === "SCHEDULED").length,
    published: snapshot.posts.filter((post) => post.status === "PUBLISHED").length,
    archived: snapshot.posts.filter((post) => post.status === "ARCHIVED").length,
  };
}

export function flattenComments(
  comments: CommentRecord[],
  depth = 0,
): FlattenedCommentRecord[] {
  return comments.flatMap((comment) => [
    {
      comment,
      depth,
      replyCount: comment.replies.length,
      threadSize: getCommentThreadSize(comment),
      totalReactions: getTotalReactions(comment.reactions),
    },
    ...flattenComments(comment.replies, depth + 1),
  ]);
}

export function getReviewQueuePosts(snapshot: AdminSnapshot) {
  return sortByDateDesc(
    snapshot.posts.filter(
      (post) => post.status === "IN_REVIEW" || post.status === "CHANGES_REQUESTED",
    ),
    (post) => post.currentRevision.createdAt,
  );
}

export function getPublishedPosts(snapshot: AdminSnapshot) {
  return sortByDateDesc(
    snapshot.posts.filter((post) => post.status === "PUBLISHED"),
    (post) => getPostPublishedAt(post),
  );
}

export function getTopViewedPosts(snapshot: AdminSnapshot, limit = 5) {
  return [...getPublishedPosts(snapshot)]
    .sort((left, right) => right.viewCount - left.viewCount)
    .slice(0, limit);
}

export function getTopReactedPosts(snapshot: AdminSnapshot, limit = 5) {
  return [...getPublishedPosts(snapshot)]
    .sort(
      (left, right) =>
        getTotalReactions(right.reactions) - getTotalReactions(left.reactions) ||
        right.viewCount - left.viewCount,
    )
    .slice(0, limit);
}

export function getRecentActivity(snapshot: AdminSnapshot, limit = 6) {
  return sortByDateDesc(snapshot.auditLog, (entry) => entry.createdAt).slice(0, limit);
}

export function getRecentComments(snapshot: AdminSnapshot, limit = 6) {
  return sortByDateDesc(flattenComments(snapshot.comments), (entry) => entry.comment.createdAt).slice(
    0,
    limit,
  );
}

export function getCategoryUsage(snapshot: AdminSnapshot) {
  return snapshot.categories
    .map((category) => {
      const posts = snapshot.posts.filter((post) =>
        post.categories.some((item) => item.id === category.id),
      );

      return {
        category,
        totalPosts: posts.length,
        publishedPosts: posts.filter((post) => post.status === "PUBLISHED").length,
        videos: posts.filter((post) => post.type === "VIDEO").length,
        documents: posts.filter((post) => post.type === "DOCUMENT").length,
        membersOnly: posts.filter((post) => post.visibility === "MEMBERS_ONLY").length,
      };
    })
    .sort(
      (left, right) =>
        right.totalPosts - left.totalPosts || left.category.order - right.category.order,
    );
}

export function getTagUsage(snapshot: AdminSnapshot) {
  return snapshot.tags
    .map((tag) => {
      const posts = snapshot.posts.filter((post) =>
        post.tags.some((item) => item.id === tag.id),
      );

      return {
        tag,
        totalPosts: posts.length,
        publishedPosts: posts.filter((post) => post.status === "PUBLISHED").length,
        videos: posts.filter((post) => post.type === "VIDEO").length,
        documents: posts.filter((post) => post.type === "DOCUMENT").length,
      };
    })
    .sort(
      (left, right) =>
        right.totalPosts - left.totalPosts || left.tag.name.localeCompare(right.tag.name),
    );
}

export function getPostCountsByStatus(snapshot: AdminSnapshot) {
  return {
    total: snapshot.posts.length,
    draft: snapshot.posts.filter((post) => post.status === "DRAFT").length,
    inReview: snapshot.posts.filter((post) => post.status === "IN_REVIEW").length,
    changesRequested: snapshot.posts.filter((post) => post.status === "CHANGES_REQUESTED").length,
    approved: snapshot.posts.filter((post) => post.status === "APPROVED").length,
    scheduled: snapshot.posts.filter((post) => post.status === "SCHEDULED").length,
    published: snapshot.posts.filter((post) => post.status === "PUBLISHED").length,
    archived: snapshot.posts.filter((post) => post.status === "ARCHIVED").length,
  };
}

export function getPostCountsByType(snapshot: AdminSnapshot) {
  return {
    articles: snapshot.posts.filter((post) => post.type === "ARTICLE").length,
    videos: snapshot.posts.filter((post) => post.type === "VIDEO").length,
    documents: snapshot.posts.filter((post) => post.type === "DOCUMENT").length,
  };
}

export function getUserSummary(snapshot: AdminSnapshot, userId: string) {
  const flattenedComments = flattenComments(snapshot.comments);
  const authoredPosts = snapshot.posts.filter((post) => post.author.id === userId);
  const draftRequests = snapshot.draftRequests.filter((request) => request.requester.id === userId);
  const editRequests = snapshot.editRequests.filter((request) => request.requester.id === userId);
  const comments = flattenedComments.filter((entry) => entry.comment.author?.id === userId);
  const reviewDecisions = snapshot.revisionReviews.filter((review) => review.reviewer.id === userId);
  const auditTrail = sortByDateDesc(
    snapshot.auditLog.filter(
      (entry) => entry.actor?.id === userId || entry.post?.author.id === userId,
    ),
    (entry) => entry.createdAt,
  );

  return {
    authoredPosts,
    draftRequests,
    editRequests,
    comments,
    reviewDecisions,
    auditTrail,
  };
}

export function getUserCapabilityNotes(user: UserRecord, snapshot: AdminSnapshot) {
  const permissions = getRolePermissions(user.role);
  const notes = [
    user.canCreateDraft
      ? "Can open new drafts and keep them in revision history."
      : "Cannot create drafts until an editor or admin grants access.",
    user.showRoleBadge
      ? "Role badge can be displayed beside public comments."
      : "Role badge stays hidden on public discussion threads.",
    user.isMember
      ? "Membership-ready account can access future restricted content."
      : "No membership access is currently active.",
  ];

  if (permissions.length) {
    notes.push(
      `Active admin capabilities: ${permissions
        .map((permission) => getPermissionMeta(permission).label)
        .join(", ")}.`,
    );
  }

  if (snapshot.posts.some((post) => post.author.id === user.id && post.status === "IN_REVIEW")) {
    notes.push("Currently has content waiting in the review queue.");
  }

  return notes;
}

export function getRecommendedPostActions(post: PostRecord, editorCanPublish: boolean) {
  switch (post.status) {
    case "DRAFT":
      return [
        "Finish the revision body, taxonomy, and publication metadata.",
        "Confirm the locale, post type, and attachment set before review.",
        "Submit the draft into editorial review when the argument is ready.",
      ];
    case "IN_REVIEW":
      return [
        "Review the argument, evidence, and structure against editorial standards.",
        "Leave a revision note tied to the current revision rather than editing live content.",
        editorCanPublish
          ? "Approve, then either publish immediately or schedule the post."
          : "Approve the post and hand off publishing to an admin.",
      ];
    case "CHANGES_REQUESTED":
      return [
        "Incorporate review feedback into a refinement revision.",
        "Respond to the open editorial concern before resubmitting.",
        "Preserve the change trail rather than overwriting the existing revision.",
      ];
    case "APPROVED":
      return [
        editorCanPublish
          ? "Choose whether to publish immediately or schedule for later."
          : "Hand the approved revision to an admin for publish scheduling.",
        "Confirm slug, locale, and visibility before going live.",
        "Run a final metadata check for search and public presentation.",
      ];
    case "SCHEDULED":
      return [
        "Verify the scheduled publish timestamp and timezone.",
        "Confirm the public revision is the intended one.",
        "Monitor the release window and metrics after publication.",
      ];
    case "PUBLISHED":
      return [
        "Monitor reactions, comments, and view patterns.",
        "Route any requested changes through the edit-request workflow.",
        "Archive instead of deleting if the piece should leave public circulation.",
      ];
    case "ARCHIVED":
      return [
        "Keep the archive reason and audit context visible to staff.",
        "Restore only through a deliberate publish or scheduling decision.",
        "Use archive status instead of destructive deletion for public history.",
      ];
  }
}

export function formatAdminDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatCompactMetric(value: number) {
  return compactNumber(value);
}

export function formatConsumption(post: PostRecord) {
  const minutes = getPostConsumptionMinutes(post);

  return `${minutes} min ${post.type === "VIDEO" ? "watch" : "read"}`;
}

export function getSingleSearchParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export function buildFilterHref(
  basePath: string,
  current: Record<string, string | undefined>,
  key: string,
  value?: string,
) {
  const params = new URLSearchParams();

  for (const [paramKey, paramValue] of Object.entries(current)) {
    if (paramValue && paramKey !== key) {
      params.set(paramKey, paramValue);
    }
  }

  if (value) {
    params.set(key, value);
  }

  const query = params.toString();

  return query ? `${basePath}?${query}` : basePath;
}
