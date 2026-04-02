import type { Role } from "@/lib/types";
import { auth, getCurrentSession } from "@/lib/auth";
import { canAccessAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export type AdminActor = {
  id: string;
  email: string;
  name: string;
  role: Role;
  canCreateDraft: boolean;
  showRoleBadge: boolean;
  isMember: boolean;
  preferredLocale: "am" | "en";
  preferredTheme: "light" | "dark";
  bio: string;
};

export function hasEditorialWorkspaceAccess(role: Role, canCreateDraft: boolean) {
  return canAccessAdmin(role) || canCreateDraft;
}

export function canActorCreateDrafts(actor: AdminActor) {
  return actor.canCreateDraft || actor.role === "AUTHOR" || actor.role === "EDITOR" || actor.role === "ADMIN";
}

export function canActorViewAllPosts(actor: AdminActor) {
  return actor.role === "EDITOR" || actor.role === "ADMIN";
}

export function canActorViewPost(actor: AdminActor, authorId: string) {
  return canActorViewAllPosts(actor) || actor.id === authorId;
}

export function canActorEditPost(actor: AdminActor, authorId: string) {
  return actor.role === "ADMIN" || actor.id === authorId;
}

export function canActorReviewPosts(actor: AdminActor) {
  return actor.role === "EDITOR" || actor.role === "ADMIN";
}

export function canActorPublishPosts(actor: AdminActor, editorCanPublish: boolean) {
  return actor.role === "ADMIN" || (actor.role === "EDITOR" && editorCanPublish);
}

export function canActorArchivePosts(actor: AdminActor) {
  return actor.role === "ADMIN";
}

export function canActorManageTaxonomy(actor: AdminActor) {
  return actor.role === "EDITOR" || actor.role === "ADMIN";
}

export function canActorViewComments(actor: AdminActor) {
  return actor.role === "EDITOR" || actor.role === "ADMIN";
}

export function canActorViewAnalytics(actor: AdminActor) {
  return actor.role === "EDITOR" || actor.role === "ADMIN";
}

export async function getAdminActor(): Promise<AdminActor | null> {
  if (!auth || !prisma) {
    return null;
  }

  const session = await getCurrentSession();

  if (!session?.user?.id) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      canCreateDraft: true,
      showRoleBadge: true,
      isMember: true,
      preferredLocale: true,
      preferredTheme: true,
      bio: true,
    },
  });

  if (!user || !hasEditorialWorkspaceAccess(user.role, user.canCreateDraft)) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    canCreateDraft: user.canCreateDraft,
    showRoleBadge: user.showRoleBadge,
    isMember: user.isMember,
    preferredLocale: user.preferredLocale,
    preferredTheme: user.preferredTheme === "dark" ? "dark" : "light",
    bio: user.bio,
  };
}
