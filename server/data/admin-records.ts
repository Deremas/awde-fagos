import type { Prisma } from "@prisma/client";

import type {
  AuditLogRecord,
  DraftRequestRecord,
  EditRequestRecord,
  PostRecord,
  RevisionReviewRecord,
} from "@/lib/types";
import { mapDbUser } from "@/server/data/public-records";

export const adminDraftRequestInclude = {
  requester: true,
  reviewer: true,
} satisfies Prisma.DraftRequestInclude;

export const adminEditRequestInclude = {
  requester: true,
  reviewer: true,
} satisfies Prisma.PostEditRequestInclude;

export const adminRevisionReviewInclude = {
  reviewer: true,
} satisfies Prisma.RevisionReviewInclude;

export const adminAuditLogInclude = {
  actor: true,
} satisfies Prisma.AuditLogInclude;

export type DbDraftRequestRecord = Prisma.DraftRequestGetPayload<{
  include: typeof adminDraftRequestInclude;
}>;

export type DbEditRequestRecord = Prisma.PostEditRequestGetPayload<{
  include: typeof adminEditRequestInclude;
}>;

export type DbRevisionReviewRecord = Prisma.RevisionReviewGetPayload<{
  include: typeof adminRevisionReviewInclude;
}>;

export type DbAuditLogRecord = Prisma.AuditLogGetPayload<{
  include: typeof adminAuditLogInclude;
}>;

export function mapDbDraftRequest(row: DbDraftRequestRecord): DraftRequestRecord {
  return {
    id: row.id,
    requester: mapDbUser(row.requester)!,
    title: row.title,
    details: row.details,
    status: row.status,
    reviewNote: row.reviewNote ?? undefined,
    reviewer: mapDbUser(row.reviewer),
    createdAt: row.createdAt,
  };
}

export function mapDbEditRequest(
  row: DbEditRequestRecord,
  postById: Map<string, PostRecord>,
): EditRequestRecord | null {
  const post = postById.get(row.postId);

  if (!post) {
    return null;
  }

  return {
    id: row.id,
    post,
    requester: mapDbUser(row.requester)!,
    status: row.status,
    message: row.message,
    suggestedHtml: row.suggestedHtml ?? undefined,
    reviewer: mapDbUser(row.reviewer),
    reviewNote: row.reviewNote ?? undefined,
    createdAt: row.createdAt,
  };
}

export function mapDbRevisionReview(row: DbRevisionReviewRecord): RevisionReviewRecord {
  return {
    id: row.id,
    revisionId: row.revisionId,
    reviewer: mapDbUser(row.reviewer)!,
    decision: row.decision,
    notes: row.notes ?? undefined,
    createdAt: row.createdAt,
  };
}

export function mapDbAuditLog(
  row: DbAuditLogRecord,
  postById: Map<string, PostRecord>,
): AuditLogRecord {
  const meta =
    row.meta && typeof row.meta === "object" && !Array.isArray(row.meta)
      ? (row.meta as Record<string, string | number | boolean>)
      : undefined;

  return {
    id: row.id,
    action: row.action,
    actor: mapDbUser(row.actor),
    post: row.postId ? postById.get(row.postId) : undefined,
    meta,
    createdAt: row.createdAt,
  };
}
