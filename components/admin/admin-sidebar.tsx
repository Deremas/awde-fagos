"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  FilePenLine,
  FolderTree,
  LayoutDashboard,
  MessageSquare,
  SearchCheck,
  Settings,
  Shield,
  Tags,
  UserRoundCog,
  Users,
} from "lucide-react";

import { adminNav } from "@/lib/site";
import type { FeatureFlags, Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const icons = {
  "/admin": LayoutDashboard,
  "/admin/posts": BookOpen,
  "/admin/posts/new": FilePenLine,
  "/admin/review": SearchCheck,
  "/admin/draft-requests": Shield,
  "/admin/edit-requests": FilePenLine,
  "/admin/categories": FolderTree,
  "/admin/tags": Tags,
  "/admin/comments": MessageSquare,
  "/admin/users": Users,
  "/admin/settings": Settings,
  "/admin/analytics": Activity,
} as const;

const primaryPaths = [
  "/admin",
  "/admin/posts",
  "/admin/review",
  "/admin/draft-requests",
  "/admin/edit-requests",
  "/admin/categories",
  "/admin/users",
  "/admin/comments",
  "/admin/settings",
];

const secondaryPaths = ["/admin/posts/new", "/admin/tags", "/admin/analytics"];

export function AdminSidebar({
  counts,
  canCreateDraft,
  featureFlags,
  role,
}: {
  counts?: Partial<Record<string, number>>;
  canCreateDraft?: boolean;
  featureFlags?: FeatureFlags;
  role?: Role;
}) {
  const pathname = usePathname();
  const visibleItems = (role ? adminNav.filter((item) => canSeeNavItem(role, canCreateDraft, item.href)) : adminNav)
    .filter((item) => !item.feature || featureFlags?.[item.feature] !== false);
  const primaryItems = primaryPaths
    .map((path) => visibleItems.find((item) => item.href === path))
    .filter((item): item is (typeof visibleItems)[number] => Boolean(item));
  const secondaryItems = secondaryPaths
    .map((path) => visibleItems.find((item) => item.href === path))
    .filter((item): item is (typeof visibleItems)[number] => Boolean(item));

  return (
    <aside className="space-y-4">
      <div className="rounded-[18px] border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
        <div className="mb-5 flex items-center gap-3 border-b border-[color:var(--line)] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[color:var(--panel-strong)] text-[color:var(--accent)]">
            <UserRoundCog className="size-4" />
          </div>
          <div>
            <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
              Admin
            </p>
            <p className="font-medium text-[color:var(--ink)]">Editorial dashboard</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {primaryItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = icons[item.href as keyof typeof icons] ?? LayoutDashboard;
            const count = counts?.[item.href];

            return (
              <Link
                className={cn(
                  "group flex items-center justify-between gap-3 rounded-[14px] px-3 py-3 text-sm transition",
                  active
                    ? "bg-[color:var(--panel-strong)] text-[color:var(--ink)]"
                    : "text-[color:var(--muted-ink)] hover:bg-[color:var(--paper)] hover:text-[color:var(--ink)]",
                )}
                href={item.href}
                key={item.href}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="size-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof count === "number" && count > 0 ? (
                  <span className="rounded-full border border-[color:var(--line)] px-2 py-0.5 text-[0.7rem] font-medium">
                    {count}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      {secondaryItems.length ? (
        <div className="rounded-[18px] border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
          <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Utilities
          </p>
          <div className="mt-3 grid gap-2">
            {secondaryItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = icons[item.href as keyof typeof icons] ?? LayoutDashboard;

              return (
                <Link
                  className={cn(
                    "flex items-center gap-3 rounded-[14px] px-3 py-3 text-sm transition",
                    active
                      ? "bg-[color:var(--panel-strong)] text-[color:var(--ink)]"
                      : "text-[color:var(--muted-ink)] hover:bg-[color:var(--paper)] hover:text-[color:var(--ink)]",
                  )}
                  href={item.href}
                  key={item.href}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
    </aside>
  );
}

function canSeeNavItem(role: Role, canCreateDraft: boolean | undefined, href: string) {
  const accessMap: Record<Role, string[]> = {
    USER: canCreateDraft ? ["/admin", "/admin/posts", "/admin/posts/new", "/admin/review"] : [],
    MEMBER: canCreateDraft ? ["/admin", "/admin/posts", "/admin/posts/new", "/admin/review"] : [],
    AUTHOR: ["/admin", "/admin/posts", "/admin/posts/new", "/admin/review"],
    EDITOR: [
      "/admin",
      "/admin/posts",
      "/admin/posts/new",
      "/admin/review",
      "/admin/draft-requests",
      "/admin/edit-requests",
      "/admin/categories",
      "/admin/tags",
      "/admin/analytics",
    ],
    ADMIN: adminNav.map((item) => item.href),
  };

  return accessMap[role].includes(href);
}
