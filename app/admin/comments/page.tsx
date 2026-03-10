import { Card } from "@/components/ui/card";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function CommentsPage() {
  const snapshot = await getAdminSnapshot();

  return (
    <Card className="p-6">
      <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
        Comment moderation
      </p>
      <div className="mt-4 space-y-4">
        {snapshot.comments.map((comment) => (
          <div
            className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
            key={comment.id}
          >
            <p className="font-semibold text-[color:var(--ink)]">{comment.author?.name}</p>
            <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">{comment.body}</p>
            <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
              {comment.status}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
