import { Eye, Flame, FolderTree, PlaySquare } from "lucide-react";

import {
  getCategoryUsage,
  getTopReactedPosts,
  getTopViewedPosts,
  getTotalReactions,
} from "@/lib/admin";
import { MetricCard } from "@/components/admin/metric-card";
import {
  AdminPageHeader,
  AdminPanel,
  AdminInlineNotice,
  PostStatusBadge,
  PostTypeBadge,
} from "@/components/admin/admin-ui";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function AnalyticsPage() {
  const snapshot = await getAdminSnapshot();

  if (!snapshot.settings.featureFlags.analyticsDashboard) {
    return (
      <div className="space-y-6">
        <AdminPageHeader
          description="Analytics is configured as a feature-controlled surface and is currently turned off from site settings or environment overrides."
          eyebrow="Analytics"
          title="Analytics dashboard is disabled"
        />
        <AdminInlineNotice tone="warning">
          Re-enable the analytics dashboard in settings if you want this route visible to staff again.
        </AdminInlineNotice>
      </div>
    );
  }

  const publishedPosts = snapshot.posts.filter((post) => post.status === "PUBLISHED");
  const totalViews = publishedPosts.reduce((total, post) => total + post.viewCount, 0);
  const totalReactions = publishedPosts.reduce(
    (total, post) => total + getTotalReactions(post.reactions),
    0,
  );
  const topViewed = getTopViewedPosts(snapshot, 5);
  const topReacted = getTopReactedPosts(snapshot, 5);
  const categoryUsage = getCategoryUsage(snapshot).slice(0, 5);
  const avgReadingTime = publishedPosts.length
    ? Math.round(
        publishedPosts.reduce((total, post) => total + post.readingTime, 0) / publishedPosts.length,
      )
    : 0;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        description="Analytics should help staff understand which formats, topics, and individual posts are drawing attention. This page focuses on views, reactions, and category-level performance."
        eyebrow="Analytics"
        title="Views, reactions, category distribution, and format performance"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={<Eye className="size-5" />} label="Total views" tone="#4D6A6D" value={totalViews} />
        <MetricCard
          icon={<Flame className="size-5" />}
          label="Total reactions"
          tone="#9A4127"
          value={totalReactions}
        />
        <MetricCard
          icon={<PlaySquare className="size-5" />}
          label="Published posts"
          tone="#6F7B5E"
          value={publishedPosts.length}
        />
        <MetricCard
          icon={<FolderTree className="size-5" />}
          label="Avg read time"
          tone="#7D756D"
          value={`${avgReadingTime} min`}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <AdminPanel
          description="Top viewed posts show which pieces are already pulling readers into the publication."
          eyebrow="Traffic"
          title="Most viewed posts"
        >
          <div className="space-y-4">
            {topViewed.map((post) => (
              <div
                className="rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                key={post.id}
              >
                <div className="flex flex-wrap gap-2">
                  <PostStatusBadge status={post.status} />
                  <PostTypeBadge type={post.type} />
                </div>
                <p className="mt-3 font-semibold text-[color:var(--ink)]">{post.currentRevision.title}</p>
                <div className="mt-3 grid gap-3 text-sm text-[color:var(--muted-ink)] sm:grid-cols-3">
                  <StatCell label="Views" value={post.viewCount} />
                  <StatCell label="Reactions" value={getTotalReactions(post.reactions)} />
                  <StatCell label="Author" value={post.author.name} />
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel
          description="Top reacted posts reveal where readers are not just landing, but responding."
          eyebrow="Engagement"
          title="Most reacted posts"
        >
          <div className="space-y-4">
            {topReacted.map((post) => (
              <div
                className="rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                key={post.id}
              >
                <div className="flex flex-wrap gap-2">
                  <PostStatusBadge status={post.status} />
                  <PostTypeBadge type={post.type} />
                </div>
                <p className="mt-3 font-semibold text-[color:var(--ink)]">{post.currentRevision.title}</p>
                <div className="mt-3 grid gap-3 text-sm text-[color:var(--muted-ink)] sm:grid-cols-3">
                  <StatCell label="Total reactions" value={getTotalReactions(post.reactions)} />
                  <StatCell label="Insightful" value={post.reactions.INSIGHTFUL} />
                  <StatCell label="Views" value={post.viewCount} />
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>
      </div>

      <AdminPanel
        description="Category coverage helps you see whether attention is clustering too heavily around only one part of the publication."
        eyebrow="Category spread"
        title="Top categories by current post volume"
      >
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {categoryUsage.map((entry) => (
            <div
              className="rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
              key={entry.category.id}
            >
              <p className="font-semibold text-[color:var(--ink)]">{entry.category.name}</p>
              <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                {entry.category.description}
              </p>
              <div className="mt-4 grid gap-3 text-sm text-[color:var(--muted-ink)] sm:grid-cols-2">
                <StatCell label="Posts" value={entry.totalPosts} />
                <StatCell label="Published" value={entry.publishedPosts} />
                <StatCell label="Videos" value={entry.videos} />
                <StatCell label="Documents" value={entry.documents} />
              </div>
            </div>
          ))}
        </div>
      </AdminPanel>
    </div>
  );
}

function StatCell({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-[1.2rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-3 py-2">
      <p className="text-[0.68rem] uppercase tracking-[0.18em]">{label}</p>
      <p className="mt-2 font-semibold text-[color:var(--ink)]">{value}</p>
    </div>
  );
}
