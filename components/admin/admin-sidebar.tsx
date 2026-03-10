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

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
      <div className="mb-5 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[color:var(--ink)] text-[color:var(--paper)]">
          <UserRoundCog className="size-4" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Editorial
          </p>
          <p className="font-semibold text-[color:var(--ink)]">Admin Console</p>
        </div>
      </div>
      <nav className="space-y-1">
        {adminNav.map((item) => {
          const active = pathname === item.href;
          const Icon = icons[item.href as keyof typeof icons] ?? LayoutDashboard;

          return (
            <Link
              className={cn(
                "flex items-center gap-3 rounded-[1.25rem] px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-[color:var(--ink)] text-[color:var(--paper)]"
                  : "text-[color:var(--muted-ink)] hover:bg-[color:var(--paper)] hover:text-[color:var(--ink)]",
              )}
              href={item.href}
              key={item.href}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
