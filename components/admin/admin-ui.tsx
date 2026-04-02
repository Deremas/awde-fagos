import Link from "next/link";
import { Bell, Search, UserRound } from "lucide-react";

import {
  formatAdminDate,
  formatCompactMetric,
  getCommentStatusMeta,
  getDraftRequestStatusMeta,
  getEditRequestStatusMeta,
  getLocaleMeta,
  getPermissionMeta,
  getPostStatusMeta,
  getPostTypeMeta,
  getReviewDecisionMeta,
  getRoleMeta,
  getVisibilityMeta,
} from "@/lib/admin";
import type {
  CommentStatus,
  DraftRequestStatus,
  EditRequestStatus,
  LocaleCode,
  Permission,
  PostStatus,
  PostType,
  ReviewDecision,
  Role,
  Visibility,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type ToneMeta = {
  label: string;
  className: string;
  description?: string;
};

export function AdminWorkspaceHeader({
  sessionEmail,
  isPreviewMode,
  totalPosts,
  pendingReview,
  pendingDraftRequests,
  pendingEditRequests,
}: {
  sessionEmail?: string;
  isPreviewMode: boolean;
  totalPosts: number;
  pendingReview: number;
  pendingDraftRequests: number;
  pendingEditRequests: number;
}) {
  const notificationCount = pendingReview + pendingDraftRequests + pendingEditRequests;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-[color:var(--line)] px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 items-center gap-3 rounded-[14px] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3">
          <Search className="size-4 text-[color:var(--muted-ink)]" />
          <input
            className="w-full bg-transparent text-sm text-[color:var(--ink)] outline-none placeholder:text-[color:var(--muted-ink)]"
            placeholder="Search posts, reviews, or users"
            readOnly
            value=""
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            aria-label="Notifications"
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-[14px] border border-[color:var(--line)] bg-[color:var(--paper)] text-[color:var(--ink)]"
            type="button"
          >
            <Bell className="size-4" />
            {notificationCount > 0 ? (
              <span className="absolute -right-1 -top-1 rounded-full bg-[color:var(--accent)] px-1.5 py-0.5 text-[0.68rem] text-white">
                {notificationCount}
              </span>
            ) : null}
          </button>
          <div className="flex min-w-[15rem] items-center gap-3 rounded-[14px] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[color:var(--panel-strong)] text-[color:var(--accent)]">
              <UserRound className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[color:var(--ink)]">
                {sessionEmail ?? "Preview mode"}
              </p>
              <p className="text-[0.72rem] uppercase tracking-[0.2em] text-[color:var(--muted-ink)]">
                {isPreviewMode ? "Preview profile" : "Admin session"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 border-b border-[color:var(--line)] px-6 py-6 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-start">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Editorial workspace
          </p>
          <div className="space-y-2">
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(1.8rem,3vw,2.7rem)] leading-[1.02] text-[color:var(--ink)]">
              Overview, review, and publishing in one quieter workspace
            </h1>
            <p className="max-w-4xl text-sm leading-7 text-[color:var(--muted-ink)]">
              The dashboard keeps the operational surface compact: review queues, publishing status,
              governance actions, and contributor management remain visible without turning the admin
              into a wall of controls.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/admin/posts/new">New draft</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/review">Open review queue</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">View public site</Link>
          </Button>
        </div>
      </div>
      <div className="grid gap-4 px-6 py-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="flex flex-wrap gap-3">
          <InfoChip label="Mode" value={isPreviewMode ? "Preview data" : "Live auth session"} />
          <InfoChip label="Operator" value={sessionEmail ?? "Preview mode"} />
          <InfoChip label="Posts" value={formatCompactMetric(totalPosts)} />
          <InfoChip label="Review queue" value={formatCompactMetric(pendingReview)} />
          <InfoChip
            label="Draft requests"
            value={formatCompactMetric(pendingDraftRequests)}
          />
          <InfoChip
            label="Edit requests"
            value={formatCompactMetric(pendingEditRequests)}
          />
        </div>
        <p className="text-sm leading-7 text-[color:var(--muted-ink)] lg:max-w-md lg:text-right">
          {isPreviewMode
            ? "Auth or live admin CRUD is not fully configured, so the dashboard is rendering against the editorial snapshot while the operational surface is built out."
            : "You are in the authenticated admin shell with database-backed reads and core write actions for settings, moderation, and contributor governance."}
        </p>
      </div>
    </Card>
  );
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
  badges,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
  badges?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-6 py-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            {eyebrow}
          </p>
          <div className="space-y-2">
            <h2 className="font-[family-name:var(--font-display)] text-[clamp(1.7rem,2.5vw,2.35rem)] leading-[1.04] text-[color:var(--ink)]">
              {title}
            </h2>
            <p className="max-w-4xl text-sm leading-7 text-[color:var(--muted-ink)]">
              {description}
            </p>
          </div>
        </div>
        {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
      </div>
      {badges ? <div className="flex flex-wrap gap-2">{badges}</div> : null}
    </div>
  );
}

export function AdminPanel({
  eyebrow,
  title,
  description,
  action,
  className,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <div className="flex flex-col gap-4 border-b border-[color:var(--line)] px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          {eyebrow ? (
            <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
              {eyebrow}
            </p>
          ) : null}
          <h3 className="text-lg font-semibold text-[color:var(--ink)]">{title}</h3>
          {description ? (
            <p className="max-w-3xl text-sm leading-7 text-[color:var(--muted-ink)]">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="flex flex-wrap gap-3">{action}</div> : null}
      </div>
      <div className="px-6 py-5">{children}</div>
    </Card>
  );
}

export function AdminFilterBar({
  label,
  options,
}: {
  label: string;
  options: Array<{
    href: string;
    label: string;
    active?: boolean;
    count?: number;
  }>;
}) {
  return (
    <div className="space-y-2">
      <p className="text-[0.68rem] uppercase tracking-[0.2em] text-[color:var(--muted-ink)]">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Link
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition",
              option.active
                ? "border-[color:var(--accent)] bg-[color:var(--paper-elevated)] text-[color:var(--ink)]"
                : "border-[color:var(--line)] bg-[color:var(--panel)] text-[color:var(--muted-ink)] hover:border-[color:var(--accent)] hover:text-[color:var(--ink)]",
            )}
            href={option.href}
            key={`${label}-${option.label}`}
          >
            <span>{option.label}</span>
            {typeof option.count === "number" ? (
              <span className="rounded-full bg-[color:var(--paper)] px-2 py-0.5 text-[0.72rem] font-semibold text-[color:var(--ink)]">
                {formatCompactMetric(option.count)}
              </span>
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function AdminEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[1.7rem] border border-dashed border-[color:var(--line)] bg-[color:var(--paper)] px-5 py-8 text-center">
      <p className="font-semibold text-[color:var(--ink)]">{title}</p>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[color:var(--muted-ink)]">
        {description}
      </p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function AdminInlineNotice({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "success" | "warning";
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-[1.4rem] border px-4 py-3 text-sm leading-7",
        tone === "success" &&
          "border-emerald-200 bg-emerald-100 text-emerald-950",
        tone === "warning" &&
          "border-amber-200 bg-amber-100 text-amber-950",
        tone === "neutral" &&
          "border-[color:var(--line)] bg-[color:var(--panel)] text-[color:var(--muted-ink)]",
      )}
    >
      {children}
    </div>
  );
}

export function AdminKeyValueGrid({
  items,
  columns = 2,
}: {
  items: Array<{
    label: string;
    value: React.ReactNode;
    hint?: string;
  }>;
  columns?: 2 | 3;
}) {
  return (
    <div className={cn("grid gap-3", columns === 3 ? "lg:grid-cols-3" : "sm:grid-cols-2")}>
      {items.map((item) => (
        <div
          className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
          key={item.label}
        >
          <p className="text-[0.68rem] uppercase tracking-[0.2em] text-[color:var(--muted-ink)]">
            {item.label}
          </p>
          <div className="mt-2 text-sm font-semibold leading-6 text-[color:var(--ink)]">
            {item.value}
          </div>
          {item.hint ? (
            <p className="mt-2 text-sm leading-6 text-[color:var(--muted-ink)]">{item.hint}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function AdminTimeline({
  items,
}: {
  items: Array<{
    id: string;
    title: string;
    detail?: string;
    timestamp?: Date;
    badge?: React.ReactNode;
  }>;
}) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div
          className="grid gap-3 rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 lg:grid-cols-[auto_1fr]"
          key={item.id}
        >
          <div className="flex items-start gap-3">
            <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[color:var(--accent)]" />
            <div className="space-y-1">
              <p className="font-semibold text-[color:var(--ink)]">{item.title}</p>
              {item.detail ? (
                <p className="text-sm leading-7 text-[color:var(--muted-ink)]">{item.detail}</p>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {item.badge}
            {item.timestamp ? (
              <span className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                {formatAdminDate(item.timestamp)}
              </span>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminActionList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-sm leading-7 text-[color:var(--muted-ink)]"
          key={item}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export function PostStatusBadge({ status }: { status: PostStatus }) {
  return <ToneBadge meta={getPostStatusMeta(status)} />;
}

export function PostTypeBadge({ type }: { type: PostType }) {
  return <ToneBadge meta={getPostTypeMeta(type)} />;
}

export function VisibilityBadge({ visibility }: { visibility: Visibility }) {
  return <ToneBadge meta={getVisibilityMeta(visibility)} />;
}

export function LocaleBadge({ locale }: { locale: LocaleCode }) {
  return <ToneBadge meta={getLocaleMeta(locale)} />;
}

export function RoleBadge({ role }: { role: Role }) {
  return <ToneBadge meta={getRoleMeta(role)} />;
}

export function DraftRequestStatusBadge({
  status,
}: {
  status: DraftRequestStatus;
}) {
  return <ToneBadge meta={getDraftRequestStatusMeta(status)} />;
}

export function EditRequestStatusBadge({
  status,
}: {
  status: EditRequestStatus;
}) {
  return <ToneBadge meta={getEditRequestStatusMeta(status)} />;
}

export function CommentStatusBadge({ status }: { status: CommentStatus }) {
  return <ToneBadge meta={getCommentStatusMeta(status)} />;
}

export function ReviewDecisionBadge({
  decision,
}: {
  decision: ReviewDecision;
}) {
  return <ToneBadge meta={getReviewDecisionMeta(decision)} />;
}

export function PermissionBadge({
  permission,
}: {
  permission: Permission;
}) {
  return <ToneBadge meta={getPermissionMeta(permission)} />;
}

function ToneBadge({
  meta,
  className,
}: {
  meta: ToneMeta;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em]",
        meta.className,
        className,
      )}
      title={meta.description}
    >
      {meta.label}
    </span>
  );
}

function InfoChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--line)] bg-[color:var(--paper)] px-3 py-2 text-sm text-[color:var(--muted-ink)]">
      <span className="text-[0.68rem] uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
        {label}
      </span>
      <span className="font-semibold text-[color:var(--ink)]">{value}</span>
    </span>
  );
}
