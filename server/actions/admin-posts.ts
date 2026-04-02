"use server";

import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import slugify from "slugify";
import { z } from "zod";

import { extractPlainText, sanitizeRichContent } from "@/lib/content";
import type { AuditAction, PostStatus, RevisionKind } from "@/lib/types";
import { prisma } from "@/lib/prisma";
import {
  canActorArchivePosts,
  canActorCreateDrafts,
  canActorEditPost,
  canActorPublishPosts,
  canActorReviewPosts,
  getAdminActor,
} from "@/server/admin/access";

const localeSchema = z.enum(["am", "en"]);
const postTypeSchema = z.enum(["ARTICLE", "VIDEO", "DOCUMENT"]);
const visibilitySchema = z.enum(["PUBLIC", "MEMBERS_ONLY"]);
const reviewDecisionSchema = z.enum(["COMMENTED", "CHANGES_REQUESTED", "APPROVED"]);
const lifecycleIntentSchema = z.enum(["PUBLISH", "SCHEDULE", "ARCHIVE", "RESTORE"]);

const postEditorSchema = z.object({
  postId: z.string().trim().min(1).optional(),
  title: z.string().trim().min(3).max(200),
  subtitle: z.string().trim().max(200).optional(),
  excerpt: z.string().trim().max(400).optional(),
  slug: z.string().trim().max(160).optional(),
  type: postTypeSchema,
  locale: localeSchema,
  visibility: visibilitySchema,
  coverImageUrl: z.string().trim().max(2000).optional(),
  youtubeUrl: z.string().trim().max(2000).optional(),
  contentHtml: z.string().trim().min(1),
  contentText: z.string().trim().optional(),
});

const reviewSchema = z.object({
  postId: z.string().trim().min(1),
  revisionId: z.string().trim().min(1),
  decision: reviewDecisionSchema,
  notes: z.string().trim().max(1200).optional(),
});

const lifecycleSchema = z.object({
  postId: z.string().trim().min(1),
  intent: lifecycleIntentSchema,
  publishAt: z.string().trim().optional(),
});

type TransactionClient = Prisma.TransactionClient;

export async function createPostDraftAction(formData: FormData) {
  const actor = await requireDraftAuthor();
  const parsed = parsePostEditorForm(formData);

  const postId = await prisma!.$transaction(async (tx) => {
    const slug = await resolveUniqueSlug(tx, parsed.slug || parsed.title, parsed.locale);
    const taxonomy = await resolveTaxonomy(tx, formData);

    const post = await tx.post.create({
      data: {
        type: parsed.type,
        status: "DRAFT",
        visibility: parsed.visibility,
        locale: parsed.locale,
        slug,
        authorId: actor.id,
      },
      select: {
        id: true,
      },
    });

    const revision = await tx.postRevision.create({
      data: buildRevisionCreateInput({
        actorId: actor.id,
        kind: "DRAFT",
        locale: parsed.locale,
        number: 1,
        payload: parsed,
        postId: post.id,
      }),
      select: {
        id: true,
      },
    });

    await tx.post.update({
      where: {
        id: post.id,
      },
      data: {
        currentRevisionId: revision.id,
      },
    });

    await syncTaxonomy(tx, post.id, taxonomy.categoryIds, taxonomy.tagIds);
    await createAuditLog(tx, {
      action: "POST_CREATED",
      actorId: actor.id,
      postId: post.id,
      meta: {
        locale: parsed.locale,
        type: parsed.type,
      },
    });
    await createAuditLog(tx, {
      action: "REVISION_CREATED",
      actorId: actor.id,
      postId: post.id,
      meta: {
        kind: "DRAFT",
        revisionNumber: 1,
      },
    });

    return post.id;
  });

  revalidateAdminPostRoutes(postId);
  redirect(withActionState(`/admin/posts/${postId}/edit`, "saved"));
}

export async function savePostDraftAction(formData: FormData) {
  const postId = await persistDraftRevision(formData, false);

  redirect(withActionState(`/admin/posts/${postId}/edit`, "saved"));
}

export async function saveAndSubmitPostForReviewAction(formData: FormData) {
  const postId = await persistDraftRevision(formData, true);

  redirect(withActionState(`/admin/review/${postId}`, "saved"));
}

export async function reviewPostRevisionAction(formData: FormData) {
  if (!prisma) {
    throw new Error("Editorial review requires a database connection.");
  }

  const actor = await getAdminActor();

  if (!actor || !canActorReviewPosts(actor)) {
    throw new Error("You do not have permission to review revisions.");
  }

  const parsed = reviewSchema.parse({
    postId: formData.get("postId"),
    revisionId: formData.get("revisionId"),
    decision: formData.get("decision"),
    notes: normalizeOptionalString(formData.get("notes")),
  });

  const post = await prisma.post.findUnique({
    where: {
      id: parsed.postId,
    },
    select: {
      id: true,
      authorId: true,
      slug: true,
      status: true,
      currentRevisionId: true,
      categories: {
        include: {
          category: {
            select: {
              slug: true,
            },
          },
        },
      },
      tags: {
        include: {
          tag: {
            select: {
              slug: true,
            },
          },
        },
      },
      type: true,
    },
  });

  if (!post || post.currentRevisionId !== parsed.revisionId) {
    throw new Error("The selected revision is no longer current.");
  }

  if (post.authorId === actor.id && actor.role !== "ADMIN") {
    throw new Error("Editors should not review their own current revision.");
  }

  if (post.status !== "IN_REVIEW" && post.status !== "CHANGES_REQUESTED") {
    throw new Error("Only revisions in the review workflow can be decided here.");
  }

  const nextStatus: PostStatus =
    parsed.decision === "APPROVED"
      ? "APPROVED"
      : parsed.decision === "CHANGES_REQUESTED"
        ? "CHANGES_REQUESTED"
        : post.status === "CHANGES_REQUESTED"
          ? "CHANGES_REQUESTED"
          : "IN_REVIEW";

  await prisma.$transaction(async (tx) => {
    await tx.revisionReview.create({
      data: {
        revisionId: parsed.revisionId,
        reviewerId: actor.id,
        decision: parsed.decision,
        notes: parsed.notes ?? null,
      },
    });

    if (nextStatus !== post.status) {
      await tx.post.update({
        where: {
          id: parsed.postId,
        },
        data: {
          status: nextStatus,
        },
      });

      await createAuditLog(tx, {
        action: "POST_STATUS_CHANGED",
        actorId: actor.id,
        postId: parsed.postId,
        meta: {
          previousStatus: post.status,
          nextStatus,
        },
      });
    }

    await createAuditLog(tx, {
      action: parsed.decision === "APPROVED" ? "REVISION_APPROVED" : "REVISION_REVIEWED",
      actorId: actor.id,
      postId: parsed.postId,
      meta: {
        decision: parsed.decision,
        revisionId: parsed.revisionId,
      },
    });
  });

  revalidateAdminPostRoutes(parsed.postId);
  revalidatePublicPostRoutes({
    categorySlugs: post.categories.map(({ category }) => category.slug),
    postType: post.type,
    slug: post.slug,
    tagSlugs: post.tags.map(({ tag }) => tag.slug),
  });
  redirect(withActionState(`/admin/review/${parsed.postId}`, "saved"));
}

export async function changePostLifecycleAction(formData: FormData) {
  if (!prisma) {
    throw new Error("Post lifecycle changes require a database connection.");
  }

  const actor = await getAdminActor();

  if (!actor) {
    throw new Error("You must be signed in to change post lifecycle state.");
  }

  const parsed = lifecycleSchema.parse({
    postId: formData.get("postId"),
    intent: formData.get("intent"),
    publishAt: normalizeOptionalString(formData.get("publishAt")),
  });

  const [settings, post] = await Promise.all([
    prisma.siteSettings.findUnique({
      where: {
        id: 1,
      },
      select: {
        editorCanPublish: true,
      },
    }),
    prisma.post.findUnique({
      where: {
        id: parsed.postId,
      },
      select: {
        id: true,
        slug: true,
        status: true,
        type: true,
        currentRevisionId: true,
        categories: {
          include: {
            category: {
              select: {
                slug: true,
              },
            },
          },
        },
        tags: {
          include: {
            tag: {
              select: {
                slug: true,
              },
            },
          },
        },
      },
    }),
  ]);

  if (!post || !post.currentRevisionId) {
    throw new Error("Post not found.");
  }

  const editorCanPublish = settings?.editorCanPublish ?? false;
  const canPublish = canActorPublishPosts(actor, editorCanPublish);
  const canArchive = canActorArchivePosts(actor);
  const publishAt = parsed.publishAt ? parseScheduleAt(parsed.publishAt) : null;

  await prisma.$transaction(async (tx) => {
    if (parsed.intent === "PUBLISH") {
      if (!canPublish) {
        throw new Error("You do not have permission to publish posts.");
      }

      if (post.status !== "APPROVED" && post.status !== "SCHEDULED") {
        throw new Error("Only approved or scheduled posts can be published.");
      }

      await tx.post.update({
        where: {
          id: post.id,
        },
        data: {
          status: "PUBLISHED",
          publishedAt: new Date(),
          publishAt: null,
          archivedAt: null,
          publishedRevisionId: post.currentRevisionId,
        },
      });

      await createAuditLog(tx, {
        action: "POST_STATUS_CHANGED",
        actorId: actor.id,
        postId: post.id,
        meta: {
          previousStatus: post.status,
          nextStatus: "PUBLISHED",
        },
      });
      await createAuditLog(tx, {
        action: "POST_PUBLISHED",
        actorId: actor.id,
        postId: post.id,
      });
      return;
    }

    if (parsed.intent === "SCHEDULE") {
      if (!canPublish) {
        throw new Error("You do not have permission to schedule posts.");
      }

      if (!publishAt) {
        throw new Error("Select a publish date and time to schedule this post.");
      }

      if (post.status !== "APPROVED" && post.status !== "SCHEDULED") {
        throw new Error("Only approved posts can be scheduled.");
      }

      await tx.post.update({
        where: {
          id: post.id,
        },
        data: {
          status: "SCHEDULED",
          publishAt,
          archivedAt: null,
        },
      });

      await createAuditLog(tx, {
        action: "POST_STATUS_CHANGED",
        actorId: actor.id,
        postId: post.id,
        meta: {
          previousStatus: post.status,
          nextStatus: "SCHEDULED",
        },
      });
      await createAuditLog(tx, {
        action: "POST_SCHEDULED",
        actorId: actor.id,
        postId: post.id,
        meta: {
          publishAt: publishAt.toISOString(),
        },
      });
      return;
    }

    if (parsed.intent === "ARCHIVE") {
      if (!canArchive) {
        throw new Error("You do not have permission to archive posts.");
      }

      if (post.status === "ARCHIVED") {
        return;
      }

      await tx.post.update({
        where: {
          id: post.id,
        },
        data: {
          status: "ARCHIVED",
          archivedAt: new Date(),
          publishAt: null,
        },
      });

      await createAuditLog(tx, {
        action: "POST_STATUS_CHANGED",
        actorId: actor.id,
        postId: post.id,
        meta: {
          previousStatus: post.status,
          nextStatus: "ARCHIVED",
        },
      });
      await createAuditLog(tx, {
        action: "POST_ARCHIVED",
        actorId: actor.id,
        postId: post.id,
      });
      return;
    }

    if (!canArchive) {
      throw new Error("You do not have permission to restore archived posts.");
    }

    if (post.status !== "ARCHIVED") {
      throw new Error("Only archived posts can be restored.");
    }

    await tx.post.update({
      where: {
        id: post.id,
      },
      data: {
        status: "APPROVED",
        archivedAt: null,
        publishAt: null,
      },
    });

    await createAuditLog(tx, {
      action: "POST_STATUS_CHANGED",
      actorId: actor.id,
      postId: post.id,
      meta: {
        previousStatus: post.status,
        nextStatus: "APPROVED",
      },
    });
  });

  revalidateAdminPostRoutes(parsed.postId);
  revalidatePublicPostRoutes({
    categorySlugs: post.categories.map(({ category }) => category.slug),
    postType: post.type,
    slug: post.slug,
    tagSlugs: post.tags.map(({ tag }) => tag.slug),
  });
  redirect(withActionState(`/admin/posts/${parsed.postId}`, "saved"));
}

async function persistDraftRevision(formData: FormData, submitForReview: boolean) {
  if (!prisma) {
    throw new Error("Draft editing requires a database connection.");
  }

  const actor = await requireDraftAuthor();
  const parsed = parsePostEditorForm(formData, true);
  const existing = await prisma.post.findUnique({
    where: {
      id: parsed.postId,
    },
    select: {
      id: true,
      authorId: true,
      slug: true,
      status: true,
      currentRevision: {
        select: {
          number: true,
        },
      },
    },
  });

  if (!existing || !existing.currentRevision) {
    throw new Error("Draft not found.");
  }

  if (!canActorEditPost(actor, existing.authorId)) {
    throw new Error("You do not have permission to edit this draft.");
  }

  if (existing.status !== "DRAFT" && existing.status !== "CHANGES_REQUESTED") {
    throw new Error("Only draft revisions and change requests can be edited directly.");
  }

  await prisma.$transaction(async (tx) => {
    const slug = await resolveUniqueSlug(tx, parsed.slug || parsed.title, parsed.locale, existing.id);
    const taxonomy = await resolveTaxonomy(tx, formData);
    const nextRevisionNumber = existing.currentRevision.number + 1;
    const nextStatus: PostStatus = submitForReview ? "IN_REVIEW" : existing.status;
    const kind: RevisionKind = existing.status === "CHANGES_REQUESTED" ? "REFINEMENT" : "DRAFT";

    const revision = await tx.postRevision.create({
      data: buildRevisionCreateInput({
        actorId: actor.id,
        kind,
        locale: parsed.locale,
        number: nextRevisionNumber,
        payload: parsed,
        postId: existing.id,
      }),
      select: {
        id: true,
      },
    });

    await tx.post.update({
      where: {
        id: existing.id,
      },
      data: {
        type: parsed.type,
        visibility: parsed.visibility,
        locale: parsed.locale,
        slug,
        currentRevisionId: revision.id,
        status: nextStatus,
      },
    });

    await syncTaxonomy(tx, existing.id, taxonomy.categoryIds, taxonomy.tagIds);
    await createAuditLog(tx, {
      action: "REVISION_CREATED",
      actorId: actor.id,
      postId: existing.id,
      meta: {
        kind,
        revisionNumber: nextRevisionNumber,
      },
    });

    if (nextStatus !== existing.status) {
      await createAuditLog(tx, {
        action: "POST_STATUS_CHANGED",
        actorId: actor.id,
        postId: existing.id,
        meta: {
          previousStatus: existing.status,
          nextStatus,
        },
      });
    }
  });

  revalidateAdminPostRoutes(existing.id);
  return existing.id;
}

async function requireDraftAuthor() {
  if (!prisma) {
    throw new Error("Draft authoring requires a database connection.");
  }

  const actor = await getAdminActor();

  if (!actor || !canActorCreateDrafts(actor)) {
    throw new Error("You do not have permission to create or edit drafts.");
  }

  return actor;
}

function parsePostEditorForm(formData: FormData, requirePostId = false) {
  const parsed = postEditorSchema.parse({
    postId: formData.get("postId"),
    title: formData.get("title"),
    subtitle: normalizeOptionalString(formData.get("subtitle")),
    excerpt: normalizeOptionalString(formData.get("excerpt")),
    slug: normalizeOptionalString(formData.get("slug")),
    type: formData.get("type"),
    locale: formData.get("locale"),
    visibility: formData.get("visibility"),
    coverImageUrl: normalizeOptionalString(formData.get("coverImageUrl")),
    youtubeUrl: normalizeOptionalString(formData.get("youtubeUrl")),
    contentHtml: formData.get("contentHtml"),
    contentText: normalizeOptionalString(formData.get("contentText")),
  });

  if (requirePostId && !parsed.postId) {
    throw new Error("Missing post id.");
  }

  const contentHtml = sanitizeRichContent(parsed.contentHtml);
  const contentText = parsed.contentText ?? extractPlainText(contentHtml);

  return {
    ...parsed,
    contentHtml,
    contentText,
  };
}

async function resolveUniqueSlug(
  tx: TransactionClient,
  rawSlug: string,
  locale: "am" | "en",
  excludingPostId?: string,
) {
  const baseSlug = slugify(rawSlug, {
    lower: true,
    strict: true,
    trim: true,
  }) || `post-${Date.now()}`;

  let candidate = baseSlug;
  let suffix = 2;

  while (
    await tx.post.findFirst({
      where: {
        locale,
        slug: candidate,
        ...(excludingPostId
          ? {
              id: {
                not: excludingPostId,
              },
            }
          : {}),
      },
      select: {
        id: true,
      },
    })
  ) {
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

async function resolveTaxonomy(tx: TransactionClient, formData: FormData) {
  const categoryIds = uniqueStrings(formData.getAll("categoryIds"));
  const tagIds = uniqueStrings(formData.getAll("tagIds"));

  const [categories, tags] = await Promise.all([
    categoryIds.length
      ? tx.category.findMany({
          where: {
            id: {
              in: categoryIds,
            },
          },
          select: {
            id: true,
          },
        })
      : Promise.resolve([]),
    tagIds.length
      ? tx.tag.findMany({
          where: {
            id: {
              in: tagIds,
            },
          },
          select: {
            id: true,
          },
        })
      : Promise.resolve([]),
  ]);

  return {
    categoryIds: categories.map((category) => category.id),
    tagIds: tags.map((tag) => tag.id),
  };
}

async function syncTaxonomy(
  tx: TransactionClient,
  postId: string,
  categoryIds: string[],
  tagIds: string[],
) {
  await tx.postCategory.deleteMany({
    where: {
      postId,
    },
  });
  await tx.postTag.deleteMany({
    where: {
      postId,
    },
  });

  if (categoryIds.length) {
    await tx.postCategory.createMany({
      data: categoryIds.map((categoryId) => ({
        postId,
        categoryId,
      })),
      skipDuplicates: true,
    });
  }

  if (tagIds.length) {
    await tx.postTag.createMany({
      data: tagIds.map((tagId) => ({
        postId,
        tagId,
      })),
      skipDuplicates: true,
    });
  }
}

function buildRevisionCreateInput({
  actorId,
  kind,
  locale,
  number,
  payload,
  postId,
}: {
  actorId: string;
  kind: RevisionKind;
  locale: "am" | "en";
  number: number;
  payload: ReturnType<typeof parsePostEditorForm>;
  postId: string;
}) {
  return {
    postId,
    number,
    kind,
    locale,
    title: payload.title,
    subtitle: payload.subtitle ?? null,
    excerpt: payload.excerpt ?? null,
    coverImageUrl: payload.coverImageUrl ?? null,
    contentHtml: payload.contentHtml,
    contentText: payload.contentText,
    youtubeUrl: payload.youtubeUrl ?? null,
    youtubeId: extractYouTubeId(payload.youtubeUrl) ?? null,
    createdById: actorId,
  };
}

function extractYouTubeId(url?: string) {
  if (!url) {
    return undefined;
  }

  const patterns = [
    /[?&]v=([^&#]+)/,
    /youtu\.be\/([^?&#/]+)/,
    /youtube\.com\/embed\/([^?&#/]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);

    if (match?.[1]) {
      return match[1];
    }
  }

  return undefined;
}

async function createAuditLog(
  tx: TransactionClient,
  {
    action,
    actorId,
    postId,
    meta,
  }: {
    action: AuditAction;
    actorId?: string;
    postId?: string;
    meta?: Record<string, string | number | boolean>;
  },
) {
  await tx.auditLog.create({
    data: {
      action,
      actorId,
      postId,
      meta,
    },
  });
}

function parseScheduleAt(value: string) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid schedule date.");
  }

  return parsed;
}

function uniqueStrings(values: FormDataEntryValue[]) {
  return [...new Set(values.filter((value): value is string => typeof value === "string" && value.trim().length > 0))];
}

function normalizeOptionalString(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim();

  return normalized ? normalized : undefined;
}

function revalidateAdminPostRoutes(postId: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/posts");
  revalidatePath(`/admin/posts/${postId}`);
  revalidatePath(`/admin/posts/${postId}/edit`);
  revalidatePath("/admin/review");
  revalidatePath(`/admin/review/${postId}`);
}

function revalidatePublicPostRoutes({
  categorySlugs,
  postType,
  slug,
  tagSlugs,
}: {
  categorySlugs: string[];
  postType: "ARTICLE" | "VIDEO" | "DOCUMENT";
  slug: string;
  tagSlugs: string[];
}) {
  revalidatePath("/", "layout");
  revalidatePath("/posts");
  if (postType === "VIDEO") {
    revalidatePath("/videos");
  }
  revalidatePath(`/post/${slug}`);

  for (const categorySlug of categorySlugs) {
    revalidatePath(`/category/${categorySlug}`);
  }

  for (const tagSlug of tagSlugs) {
    revalidatePath(`/tag/${tagSlug}`);
  }
}

function withActionState(path: string, state: "saved") {
  const url = new URL(path, "https://admin.local");

  url.searchParams.set("action", state);
  return `${url.pathname}${url.search}`;
}
