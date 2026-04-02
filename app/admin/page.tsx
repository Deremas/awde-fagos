import Link from "next/link";
import {
  Activity,
  Archive,
  CalendarClock,
  FileClock,
  Files,
  Flame,
  MessageSquare,
  NotebookPen,
  Sparkles,
} from "lucide-react";

import {
  getDashboardMetrics,
  formatAdminDate,
  formatCompactMetric,
  getAuditActionLabel,
  getCommentCount,
  getPostCountsByType,
  getRecentActivity,
  getRecentComments,
  getReviewQueuePosts,
  scopeAdminSnapshot,
  getTopViewedPosts,
  getTotalReactions,
} from "@/lib/admin";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/admin/metric-card";
import {
  AdminActionList,
  AdminKeyValueGrid,
  AdminPageHeader,
  AdminPanel,
  AdminTimeline,
  CommentStatusBadge,
  DraftRequestStatusBadge,
  EditRequestStatusBadge,
  PostStatusBadge,
  PostTypeBadge,
} from "@/components/admin/admin-ui";
import { getAdminActor } from "@/server/admin/access";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function AdminOverviewPage() {
  const actor = await getAdminActor();
  const snapshot = scopeAdminSnapshot(await getAdminSnapshot(), actor);
  const metrics = getDashboardMetrics(snapshot);
  const reviewQueue = getReviewQueuePosts(snapshot).slice(0, 4);
  const topViewed = getTopViewedPosts(snapshot, 4);
  const recentActivity = getRecentActivity(snapshot, 5);
  const recentComments = getRecentComments(snapshot, 4);
  const totalComments = getCommentCount(snapshot.comments);
  const postTypes = getPostCountsByType(snapshot);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <>
            <Button asChild>
              <Link href="/admin/posts/new">Open new draft</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/review">Review queue</Link>
            </Button>
          </>
        }
        badges={
          <>
            <PostTypeBadge type="ARTICLE" />
            <PostTypeBadge type="VIDEO" />
            <PostTypeBadge type="DOCUMENT" />
          </>
        }
        description="Use the overview to see editorial pressure, community activity, current publishing posture, and which parts of the system are demanding attention right now."
        eyebrow="Operations overview"
        title="Publishing pressure, workflow health, and community signals"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={<Files className="size-5" />} label="Total posts" value={metrics.totalPosts} />
        <MetricCard
          icon={<NotebookPen className="size-5" />}
          label="Pending review"
          tone="#6F7B5E"
          value={metrics.pendingReview}
        />
        <MetricCard
          icon={<CalendarClock className="size-5" />}
          label="Scheduled"
          tone="#4D6A6D"
          value={metrics.scheduled}
        />
        <MetricCard
          icon={<FileClock className="size-5" />}
          label="Draft requests"
          tone="#9A4127"
          value={metrics.pendingDraftRequests}
        />
        <MetricCard
          icon={<Sparkles className="size-5" />}
          label="Published"
          tone="#4D7A67"
          value={metrics.published}
        />
        <MetricCard
          icon={<Archive className="size-5" />}
          label="Archived"
          tone="#7D756D"
          value={metrics.archived}
        />
        <MetricCard
          icon={<Flame className="size-5" />}
          label="Edit requests"
          tone="#A06039"
          value={metrics.pendingEditRequests}
        />
        <MetricCard
          icon={<MessageSquare className="size-5" />}
          label="Comments"
          tone="#6A5C94"
          value={formatCompactMetric(totalComments)}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <AdminPanel
          action={
            <Button asChild size="sm" variant="ghost">
              <Link href="/admin/review">Open full queue</Link>
            </Button>
          }
          description="These items represent the current editorial bottlenecks across post review, creator onboarding, and post-publication change management."
          eyebrow="Workflow pressure"
          title="What needs action next"
        >
          <div className="space-y-4">
            {reviewQueue.map((post) => (
              <Link
                className="block rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 transition hover:border-[color:var(--accent)]"
                href={`/admin/review/${post.id}`}
                key={post.id}
              >
                <div className="flex flex-wrap gap-2">
                  <PostStatusBadge status={post.status} />
                  <PostTypeBadge type={post.type} />
                </div>
                <p className="mt-3 font-semibold text-[color:var(--ink)]">{post.currentRevision.title}</p>
                <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                  {post.author.name} · Revision {post.currentRevision.number} · {formatAdminDate(post.currentRevision.createdAt)}
                </p>
              </Link>
            ))}
            {!reviewQueue.length ? (
              <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 text-sm leading-7 text-[color:var(--muted-ink)]">
                The review queue is currently clear.
              </div>
            ) : null}
            <div className="grid gap-3 lg:grid-cols-2">
              <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-[color:var(--ink)]">Draft requests</p>
                  <DraftRequestStatusBadge status="PENDING" />
                </div>
                <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">
                  {metrics.pendingDraftRequests} creators are waiting for draft access decisions.
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-[color:var(--ink)]">Edit requests</p>
                  <EditRequestStatusBadge status="PENDING" />
                </div>
                <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">
                  {metrics.pendingEditRequests} published posts have requested change reviews waiting.
                </p>
              </div>
            </div>
          </div>
        </AdminPanel>

        <AdminPanel
          action={
            <Button asChild size="sm" variant="ghost">
              <Link href="/admin/settings">Open settings</Link>
            </Button>
          }
          description="These settings decide who can publish and whether public discussion remains open."
          eyebrow="Policy snapshot"
          title="Current operational posture"
        >
          <AdminKeyValueGrid
            items={[
              {
                label: "Editor publish policy",
                value: snapshot.settings.editorCanPublish ? "Editors may publish" : "Admins publish only",
                hint: snapshot.settings.editorCanPublish
                  ? "Editors can approve and take a revision live without admin handoff."
                  : "Editors can approve, but final publish remains an admin action.",
              },
              {
                label: "Comments",
                value: snapshot.settings.commentsEnabled ? "Enabled" : "Disabled",
                hint: "Public comment forms rely on this switch in the write API layer.",
              },
              {
                label: "Default locale",
                value: snapshot.settings.defaultLocale.toUpperCase(),
                hint: "Used as the editorial default when creating new content.",
              },
              {
                label: "Default theme",
                value: snapshot.settings.defaultTheme,
                hint: "Theme preference is persisted separately in cookies for readers.",
              },
              {
                label: "Article / video / document mix",
                value: `${postTypes.articles} / ${postTypes.videos} / ${postTypes.documents}`,
                hint: "Useful for keeping the publication balanced across formats.",
              },
              {
                label: "Site title",
                value: snapshot.settings.siteTitle,
                hint: snapshot.settings.siteDescription,
              },
            ]}
            columns={2}
          />
        </AdminPanel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <AdminPanel
          action={
            <Button asChild size="sm" variant="ghost">
              <Link href="/admin/analytics">Open analytics</Link>
            </Button>
          }
          description="These are the pieces already attracting attention from readers. Use this to guide front-page placement, follow-up discussion, and future commissioning."
          eyebrow="Top performers"
          title="Posts already drawing readers"
        >
          <div className="space-y-4">
            {topViewed.map((post) => (
              <Link
                className="block rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 transition hover:border-[color:var(--accent)]"
                href={`/admin/posts/${post.id}`}
                key={post.id}
              >
                <div className="flex flex-wrap gap-2">
                  <PostStatusBadge status={post.status} />
                  <PostTypeBadge type={post.type} />
                </div>
                <div className="mt-3 flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[color:var(--ink)]">{post.currentRevision.title}</p>
                    <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                      {post.author.name} · {post.viewCount} views · {getTotalReactions(post.reactions)} total reactions
                    </p>
                  </div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                    {formatAdminDate(post.publishedAt ?? post.currentRevision.createdAt)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel
          action={
            <Button asChild size="sm" variant="ghost">
              <Link href="/admin/comments">Moderate comments</Link>
            </Button>
          }
          description="Recent public responses help you spot where a story is generating thoughtful discussion versus moderation pressure."
          eyebrow="Recent discussion"
          title="Latest public comments"
        >
          <div className="space-y-4">
            {recentComments.map((entry) => {
              const post = snapshot.posts.find((item) => item.id === entry.comment.postId);

              return (
                <div
                  className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                  key={entry.comment.id}
                >
                  <div className="flex flex-wrap gap-2">
                    <CommentStatusBadge status={entry.comment.status} />
                    {post ? <PostTypeBadge type={post.type} /> : null}
                  </div>
                  <p className="mt-3 font-semibold text-[color:var(--ink)]">
                    {entry.comment.author?.name ?? "Guest"} on {post?.currentRevision.title ?? "Unknown post"}
                  </p>
                  <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                    {entry.comment.body}
                  </p>
                  <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                    {entry.replyCount} direct replies · {entry.totalReactions} reactions · {formatAdminDate(entry.comment.createdAt)}
                  </p>
                </div>
              );
            })}
          </div>
        </AdminPanel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <AdminPanel
          action={
            <Button asChild size="sm" variant="ghost">
              <Link href="/admin/analytics">View all activity</Link>
            </Button>
          }
          description="Audit logging should make operational change visible even before the dashboard is fully database-backed."
          eyebrow="Recent activity"
          title="Traceable platform actions"
        >
          <AdminTimeline
            items={recentActivity.map((entry) => ({
              id: entry.id,
              title: getAuditActionLabel(entry.action),
              detail: `${entry.actor?.name ?? "System"} · ${entry.post?.currentRevision.title ?? "Platform"}`,
              timestamp: entry.createdAt,
              badge: entry.post ? <PostStatusBadge status={entry.post.status} /> : <ActivityBadge />,
            }))}
          />
        </AdminPanel>

        <AdminPanel
          description="The dashboard should keep the next operational moves visible instead of forcing editors to infer process from raw tables."
          eyebrow="Operator checklist"
          title="Admin-side priorities"
        >
          <AdminActionList
            items={[
              "Keep review items moving so approved pieces do not stall before publish or scheduling.",
              "Use draft requests to control who enters the authoring system without promoting every contributor to a role change.",
              "Treat edit requests as the only safe path for published content changes when the requester is not an admin performing a hotfix.",
              "Moderate comments with archive-minded traceability, not destructive cleanup.",
            ]}
          />
        </AdminPanel>
      </div>
    </div>
  );
}

function ActivityBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-800">
      Activity
    </span>
  );
}
