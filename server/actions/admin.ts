"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { featureKeys, resolveFeatureFlags } from "@/lib/features";
import type { AuditAction, CommentStatus, Role } from "@/lib/types";
import { hasPermission } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { getAdminActor } from "@/server/admin/access";

const commentStatusSchema = z.enum(["VISIBLE", "HIDDEN", "DELETED"]);
const roleSchema = z.enum(["USER", "MEMBER", "AUTHOR", "EDITOR", "ADMIN"]);
const localeSchema = z.enum(["am", "en"]);
const themeSchema = z.enum(["light", "dark"]);

const settingsSchema = z.object({
  siteTitle: z.string().trim().min(2).max(120),
  siteDescription: z.string().trim().min(8).max(240),
  defaultLocale: localeSchema,
  defaultTheme: themeSchema,
  editorCanPublish: z.boolean(),
  commentsEnabled: z.boolean(),
  returnTo: z.string().optional(),
});

const commentModerationSchema = z.object({
  commentId: z.string().trim().min(1),
  status: commentStatusSchema,
  returnTo: z.string().trim().optional(),
});

const draftRequestReviewSchema = z.object({
  draftRequestId: z.string().trim().min(1),
  decision: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().trim().max(600).optional(),
  returnTo: z.string().trim().optional(),
});

const userGovernanceSchema = z.object({
  userId: z.string().trim().min(1),
  role: roleSchema,
  canCreateDraft: z.boolean(),
  showRoleBadge: z.boolean(),
  isMember: z.boolean(),
  preferredLocale: localeSchema,
  preferredTheme: themeSchema,
  bio: z.string().trim().max(1200),
  returnTo: z.string().trim().optional(),
});

type AdminCapability = "manageSettings" | "moderateComments" | "reviewDraftRequests" | "manageUsers";

export async function updateSiteSettingsAction(formData: FormData) {
  await requireCapability("manageSettings");
  const parsed = settingsSchema.parse({
    siteTitle: formData.get("siteTitle"),
    siteDescription: formData.get("siteDescription"),
    defaultLocale: formData.get("defaultLocale"),
    defaultTheme: formData.get("defaultTheme"),
    editorCanPublish: formData.get("editorCanPublish") === "on",
    commentsEnabled: formData.get("commentsEnabled") === "on",
    returnTo: formData.get("returnTo"),
  });
  const featureFlags = resolveFeatureFlags(
    Object.fromEntries(
      featureKeys.map((key) => [key, formData.get(`feature-${key}`) === "on"]),
    ),
  );

  await prisma!.siteSettings.upsert({
    where: {
      id: 1,
    },
    update: {
      siteTitle: parsed.siteTitle,
      siteDescription: parsed.siteDescription,
      defaultLocale: parsed.defaultLocale,
      defaultTheme: parsed.defaultTheme,
      editorCanPublish: parsed.editorCanPublish,
      commentsEnabled: parsed.commentsEnabled,
      featureFlags,
    },
    create: {
      id: 1,
      siteTitle: parsed.siteTitle,
      siteDescription: parsed.siteDescription,
      defaultLocale: parsed.defaultLocale,
      defaultTheme: parsed.defaultTheme,
      editorCanPublish: parsed.editorCanPublish,
      commentsEnabled: parsed.commentsEnabled,
      featureFlags,
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  redirect(withActionState(parsed.returnTo ?? "/admin/settings", "saved"));
}

export async function moderateCommentAction(formData: FormData) {
  const actor = await requireCapability("moderateComments");
  const parsed = commentModerationSchema.parse({
    commentId: formData.get("commentId"),
    status: formData.get("status"),
    returnTo: formData.get("returnTo"),
  });

  const existing = await prisma!.comment.findUnique({
    where: {
      id: parsed.commentId,
    },
    select: {
      id: true,
      status: true,
      post: {
        select: {
          slug: true,
        },
      },
    },
  });

  if (!existing) {
    throw new Error("Comment not found.");
  }

  if (existing.status !== parsed.status) {
    await prisma!.comment.update({
      where: {
        id: parsed.commentId,
      },
      data: {
        status: parsed.status,
      },
    });

    await createAuditLog({
      action: "COMMENT_MODERATED",
      actorId: actor.id,
      meta: {
        commentId: parsed.commentId,
        previousStatus: existing.status,
        nextStatus: parsed.status,
      },
    });
  }

  revalidatePath("/admin/comments");
  if (existing.post?.slug) {
    revalidatePath(`/post/${existing.post.slug}`);
  }
  redirect(withActionState(parsed.returnTo ?? "/admin/comments", "saved"));
}

export async function reviewDraftRequestAction(formData: FormData) {
  const actor = await requireCapability("reviewDraftRequests");
  const parsed = draftRequestReviewSchema.parse({
    draftRequestId: formData.get("draftRequestId"),
    decision: formData.get("decision"),
    reviewNote: normalizeOptionalString(formData.get("reviewNote")),
    returnTo: formData.get("returnTo"),
  });

  const request = await prisma!.draftRequest.findUnique({
    where: {
      id: parsed.draftRequestId,
    },
    select: {
      id: true,
      requesterId: true,
      requester: {
        select: {
          canCreateDraft: true,
        },
      },
    },
  });

  if (!request) {
    throw new Error("Draft request not found.");
  }

  await prisma!.$transaction(async (tx) => {
    await tx.draftRequest.update({
      where: {
        id: parsed.draftRequestId,
      },
      data: {
        status: parsed.decision,
        reviewNote: parsed.reviewNote ?? null,
        reviewerId: actor.id,
      },
    });

    if (parsed.decision === "APPROVED" && !request.requester.canCreateDraft) {
      await tx.user.update({
        where: {
          id: request.requesterId,
        },
        data: {
          canCreateDraft: true,
        },
      });

      await tx.auditLog.create({
        data: {
          action: "USER_CAN_CREATE_DRAFT_CHANGED",
          actorId: actor.id,
          meta: {
            userId: request.requesterId,
            source: "draft-request",
            previousValue: false,
            nextValue: true,
          },
        },
      });
    }
  });

  revalidatePath("/admin/draft-requests");
  revalidatePath("/admin/users");
  redirect(withActionState(parsed.returnTo ?? "/admin/draft-requests", "saved"));
}

export async function updateUserGovernanceAction(formData: FormData) {
  const actor = await requireCapability("manageUsers");
  const parsed = userGovernanceSchema.parse({
    userId: formData.get("userId"),
    role: formData.get("role"),
    canCreateDraft: formData.get("canCreateDraft") === "on",
    showRoleBadge: formData.get("showRoleBadge") === "on",
    isMember: formData.get("isMember") === "on",
    preferredLocale: formData.get("preferredLocale"),
    preferredTheme: formData.get("preferredTheme"),
    bio: formData.get("bio"),
    returnTo: formData.get("returnTo"),
  });

  const existing = await prisma!.user.findUnique({
    where: {
      id: parsed.userId,
    },
    select: {
      id: true,
      role: true,
      canCreateDraft: true,
      showRoleBadge: true,
    },
  });

  if (!existing) {
    throw new Error("User not found.");
  }

  if (existing.id === actor.id && parsed.role !== existing.role) {
    throw new Error("You cannot change your own role from this form.");
  }

  await prisma!.$transaction(async (tx) => {
    await tx.user.update({
      where: {
        id: parsed.userId,
      },
      data: {
        role: parsed.role,
        canCreateDraft: parsed.canCreateDraft,
        showRoleBadge: parsed.showRoleBadge,
        isMember: parsed.isMember,
        preferredLocale: parsed.preferredLocale,
        preferredTheme: parsed.preferredTheme,
        bio: parsed.bio,
      },
    });

    if (existing.role !== parsed.role) {
      await tx.auditLog.create({
        data: {
          action: "USER_ROLE_CHANGED",
          actorId: actor.id,
          meta: {
            userId: parsed.userId,
            previousRole: existing.role,
            nextRole: parsed.role,
          },
        },
      });
    }

    if (existing.canCreateDraft !== parsed.canCreateDraft) {
      await tx.auditLog.create({
        data: {
          action: "USER_CAN_CREATE_DRAFT_CHANGED",
          actorId: actor.id,
          meta: {
            userId: parsed.userId,
            previousValue: existing.canCreateDraft,
            nextValue: parsed.canCreateDraft,
          },
        },
      });
    }

    if (existing.showRoleBadge !== parsed.showRoleBadge) {
      await tx.auditLog.create({
        data: {
          action: "USER_SHOW_ROLE_BADGE_CHANGED",
          actorId: actor.id,
          meta: {
            userId: parsed.userId,
            previousValue: existing.showRoleBadge,
            nextValue: parsed.showRoleBadge,
          },
        },
      });
    }
  });

  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${parsed.userId}`);
  revalidatePath("/", "layout");
  redirect(withActionState(parsed.returnTo ?? `/admin/users/${parsed.userId}`, "saved"));
}

async function requireCapability(capability: AdminCapability) {
  if (!prisma) {
    throw new Error("Admin mutations require a database connection.");
  }

  const actor = await getAdminActor();

  if (!actor) {
    throw new Error("You must be signed in with admin access to perform this action.");
  }

  if (!canUseCapability(actor.role, capability)) {
    throw new Error("You do not have permission to perform this action.");
  }

  return actor;
}

function canUseCapability(role: Role, capability: AdminCapability) {
  switch (capability) {
    case "manageSettings":
    case "moderateComments":
    case "manageUsers":
      return hasPermission(role, "MANAGE_USERS");
    case "reviewDraftRequests":
      return role === "EDITOR" || role === "ADMIN";
  }
}

async function createAuditLog({
  action,
  actorId,
  postId,
  meta,
}: {
  action: AuditAction;
  actorId?: string;
  postId?: string;
  meta?: Record<string, string | number | boolean>;
}) {
  await prisma!.auditLog.create({
    data: {
      action,
      actorId,
      postId,
      meta,
    },
  });
}

function normalizeOptionalString(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim();

  return normalized ? normalized : undefined;
}

function withActionState(path: string, state: "saved") {
  const url = new URL(path, "https://admin.local");

  url.searchParams.set("action", state);
  return `${url.pathname}${url.search}`;
}
