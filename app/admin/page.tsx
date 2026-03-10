import {
  Activity,
  CalendarClock,
  FileClock,
  Files,
  MessageSquare,
  NotebookPen,
} from "lucide-react";

import { MetricCard } from "@/components/admin/metric-card";
import { Card } from "@/components/ui/card";
import { getAdminMetrics, getAdminSnapshot } from "@/server/data/repository";

export default async function AdminOverviewPage() {
  const metrics = await getAdminMetrics();
  const snapshot = await getAdminSnapshot();

  return (
    <div className="space-y-6">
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
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Review queue
          </p>
          <div className="mt-4 space-y-4">
            {snapshot.posts
              .filter((post) => post.status === "IN_REVIEW" || post.status === "CHANGES_REQUESTED")
              .map((post) => (
                <div
                  className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                  key={post.id}
                >
                  <p className="font-semibold text-[color:var(--ink)]">{post.currentRevision.title}</p>
                  <p className="mt-2 text-sm text-[color:var(--muted-ink)]">
                    {post.author.name} · {post.status}
                  </p>
                </div>
              ))}
          </div>
        </Card>
        <Card className="p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Recent activity
          </p>
          <div className="mt-4 space-y-4">
            {snapshot.auditLog.map((entry) => (
              <div
                className="flex items-start gap-3 rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                key={entry.id}
              >
                <div className="rounded-2xl bg-[color:var(--panel-strong)] p-2 text-[color:var(--accent-strong)]">
                  <Activity className="size-4" />
                </div>
                <div>
                  <p className="font-semibold text-[color:var(--ink)]">{entry.action}</p>
                  <p className="text-sm text-[color:var(--muted-ink)]">
                    {entry.actor?.name ?? "System"} · {entry.post?.currentRevision.title ?? "Platform"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Recent comments
          </p>
          <div className="mt-4 space-y-4">
            {snapshot.comments.map((comment) => (
              <div
                className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                key={comment.id}
              >
                <div className="flex items-center gap-2">
                  <MessageSquare className="size-4 text-[color:var(--accent-strong)]" />
                  <p className="font-semibold text-[color:var(--ink)]">{comment.author?.name}</p>
                </div>
                <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                  {comment.body}
                </p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Settings snapshot
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
              <p className="text-sm font-semibold text-[color:var(--ink)]">Editor publish</p>
              <p className="mt-2 text-sm text-[color:var(--muted-ink)]">
                {snapshot.settings.editorCanPublish ? "Enabled" : "Admin only"}
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
              <p className="text-sm font-semibold text-[color:var(--ink)]">Comments</p>
              <p className="mt-2 text-sm text-[color:var(--muted-ink)]">
                {snapshot.settings.commentsEnabled ? "Enabled" : "Disabled"}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
