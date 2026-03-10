import type { Permission, Role } from "@/lib/types";

const rolePermissions: Record<Role, Permission[]> = {
  USER: [],
  MEMBER: [],
  AUTHOR: [],
  EDITOR: [
    "VIEW_REVIEW_QUEUE_ALL",
    "MANAGE_CATEGORIES",
    "MANAGE_TAGS",
  ],
  ADMIN: [
    "VIEW_REVIEW_QUEUE_ALL",
    "VIEW_ALL_POSTS_IN_ADMIN",
    "MANAGE_USERS",
    "MANAGE_CATEGORIES",
    "MANAGE_TAGS",
    "PUBLISH_POSTS",
  ],
};

export function hasPermission(role: Role, permission: Permission) {
  return rolePermissions[role].includes(permission);
}

export function canAccessAdmin(role: Role) {
  return role === "EDITOR" || role === "ADMIN";
}
