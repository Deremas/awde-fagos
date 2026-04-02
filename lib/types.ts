export type LocaleCode = "am" | "en";
export type ThemePreference = "light" | "dark";
export type FaviconPreference = "mark" | "orbit" | "accent";
export type Role = "USER" | "MEMBER" | "AUTHOR" | "EDITOR" | "ADMIN";
export type FeatureKey =
  | "search"
  | "recentDispatches"
  | "subjectDirectory"
  | "videoPublishing"
  | "documentPublishing"
  | "membership"
  | "reactions"
  | "roleBadges"
  | "communityHighlights"
  | "contact"
  | "analyticsDashboard"
  | "localeSwitcher"
  | "themeSwitcher";
export type PostType = "ARTICLE" | "VIDEO" | "DOCUMENT";
export type PostStatus =
  | "DRAFT"
  | "IN_REVIEW"
  | "CHANGES_REQUESTED"
  | "APPROVED"
  | "SCHEDULED"
  | "PUBLISHED"
  | "ARCHIVED";
export type Visibility = "PUBLIC" | "MEMBERS_ONLY";
export type AttachmentType = "PDF" | "IMAGE" | "OTHER";
export type RevisionKind = "DRAFT" | "REFINEMENT" | "EDIT_REQUEST" | "HOTFIX";
export type ReviewDecision = "COMMENTED" | "CHANGES_REQUESTED" | "APPROVED";
export type DraftRequestStatus = "PENDING" | "APPROVED" | "REJECTED";
export type EditRequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
export type CommentStatus = "VISIBLE" | "HIDDEN" | "DELETED";
export type ReactionType = "LIKE" | "LOVE" | "INSIGHTFUL" | "DISAGREE";
export type FeatureFlags = Record<FeatureKey, boolean>;
export type Permission =
  | "VIEW_REVIEW_QUEUE_ALL"
  | "VIEW_ALL_POSTS_IN_ADMIN"
  | "MANAGE_USERS"
  | "MANAGE_CATEGORIES"
  | "MANAGE_TAGS"
  | "PUBLISH_POSTS";
export type AuditAction =
  | "USER_ROLE_CHANGED"
  | "USER_PERMISSION_CHANGED"
  | "USER_CAN_CREATE_DRAFT_CHANGED"
  | "USER_SHOW_ROLE_BADGE_CHANGED"
  | "POST_CREATED"
  | "POST_STATUS_CHANGED"
  | "POST_PUBLISHED"
  | "POST_SCHEDULED"
  | "POST_ARCHIVED"
  | "REVISION_CREATED"
  | "REVISION_REVIEWED"
  | "REVISION_APPROVED"
  | "EDIT_REQUEST_CREATED"
  | "EDIT_REQUEST_APPROVED"
  | "EDIT_REQUEST_REJECTED"
  | "COMMENT_MODERATED";

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  order: number;
}

export interface TagRecord {
  id: string;
  name: string;
  slug: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: Role;
  canCreateDraft: boolean;
  showRoleBadge: boolean;
  preferredLocale: LocaleCode;
  preferredTheme: ThemePreference;
  isMember: boolean;
  bio: string;
}

export interface AttachmentRecord {
  id: string;
  label: string;
  type: AttachmentType;
  url: string;
}

export type ReactionSummary = Record<ReactionType, number>;

export interface RevisionRecord {
  id: string;
  number: number;
  kind: RevisionKind;
  locale: LocaleCode;
  title: string;
  subtitle?: string;
  excerpt?: string;
  coverImageUrl?: string;
  contentHtml: string;
  contentText: string;
  youtubeUrl?: string;
  youtubeId?: string;
  videoDurationMinutes?: number;
  createdBy: UserRecord;
  createdAt: Date;
  attachments: AttachmentRecord[];
}

export interface PostRecord {
  id: string;
  slug: string;
  type: PostType;
  status: PostStatus;
  visibility: Visibility;
  locale: LocaleCode;
  publishAt?: Date;
  publishedAt?: Date;
  archivedAt?: Date;
  author: UserRecord;
  categories: CategoryRecord[];
  tags: TagRecord[];
  currentRevision: RevisionRecord;
  publishedRevision?: RevisionRecord;
  reactions: ReactionSummary;
  viewCount: number;
  readingTime: number;
}

export interface SearchPreviewRecord {
  id: string;
  slug: string;
  type: PostType;
  title: string;
  excerpt?: string;
  authorName: string;
  publishedLabel: string;
  consumptionLabel: string;
  categories: Array<Pick<CategoryRecord, "id" | "name" | "slug">>;
}

export interface SearchTagPreviewRecord {
  id: string;
  name: string;
  slug: string;
  count: number;
}

export interface SearchOverlayData {
  popularPosts: SearchPreviewRecord[];
  popularTags: SearchTagPreviewRecord[];
}

export interface PublicSearchResults {
  query: string;
  articles: SearchPreviewRecord[];
  videos: SearchPreviewRecord[];
  tags: SearchTagPreviewRecord[];
}

export interface CommentRecord {
  id: string;
  postId: string;
  author?: UserRecord;
  body: string;
  createdAt: Date;
  status: CommentStatus;
  reactions: ReactionSummary;
  replies: CommentRecord[];
}

export interface DraftRequestRecord {
  id: string;
  requester: UserRecord;
  title: string;
  details: string;
  status: DraftRequestStatus;
  reviewNote?: string;
  reviewer?: UserRecord;
  createdAt: Date;
}

export interface EditRequestRecord {
  id: string;
  post: PostRecord;
  requester: UserRecord;
  status: EditRequestStatus;
  message: string;
  suggestedHtml?: string;
  reviewer?: UserRecord;
  reviewNote?: string;
  createdAt: Date;
}

export interface RevisionReviewRecord {
  id: string;
  revisionId: string;
  reviewer: UserRecord;
  decision: ReviewDecision;
  notes?: string;
  createdAt: Date;
}

export interface SiteSettingsRecord {
  siteTitle: string;
  siteDescription: string;
  editorCanPublish: boolean;
  commentsEnabled: boolean;
  defaultLocale: LocaleCode;
  defaultTheme: ThemePreference;
  featureFlags: FeatureFlags;
}

export interface AuditLogRecord {
  id: string;
  action: AuditAction;
  actor?: UserRecord;
  post?: PostRecord;
  meta?: Record<string, string | number | boolean>;
  createdAt: Date;
}

export interface AdminSnapshot {
  posts: PostRecord[];
  draftRequests: DraftRequestRecord[];
  editRequests: EditRequestRecord[];
  comments: CommentRecord[];
  revisionReviews: RevisionReviewRecord[];
  users: UserRecord[];
  auditLog: AuditLogRecord[];
  settings: SiteSettingsRecord;
  categories: CategoryRecord[];
  tags: TagRecord[];
}
