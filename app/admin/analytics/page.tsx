import { Card } from "@/components/ui/card";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function AnalyticsPage() {
  const snapshot = await getAdminSnapshot();

  return (
    <Card className="p-6">
      <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
        Analytics
      </p>
      <div className="mt-4 space-y-4">
        {snapshot.posts
          .filter((post) => post.status === "PUBLISHED")
          .sort((left, right) => right.viewCount - left.viewCount)
          .map((post) => (
            <div
              className="grid gap-2 rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 sm:grid-cols-[1.4fr_0.6fr_0.6fr]"
              key={post.id}
            >
              <p className="font-semibold text-[color:var(--ink)]">{post.currentRevision.title}</p>
              <p className="text-sm text-[color:var(--muted-ink)]">{post.viewCount} views</p>
              <p className="text-sm text-[color:var(--muted-ink)]">
                {post.reactions.INSIGHTFUL} insightful
              </p>
            </div>
          ))}
      </div>
    </Card>
  );
}
