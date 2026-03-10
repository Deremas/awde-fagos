import { Card } from "@/components/ui/card";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function ReviewQueuePage() {
  const snapshot = await getAdminSnapshot();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Draft queue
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
                  {post.status} · {post.author.name}
                </p>
              </div>
            ))}
        </div>
      </Card>
      <Card className="p-6">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Revision notes
        </p>
        <div className="mt-4 space-y-4">
          {snapshot.revisionReviews.map((review) => (
            <div
              className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
              key={review.id}
            >
              <p className="font-semibold text-[color:var(--ink)]">{review.decision}</p>
              <p className="mt-2 text-sm text-[color:var(--muted-ink)]">{review.notes}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
