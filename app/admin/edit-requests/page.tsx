import { Card } from "@/components/ui/card";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function EditRequestsPage() {
  const snapshot = await getAdminSnapshot();

  return (
    <Card className="p-6">
      <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
        Edit requests
      </p>
      <div className="mt-4 space-y-4">
        {snapshot.editRequests.map((request) => (
          <div
            className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
            key={request.id}
          >
            <p className="font-semibold text-[color:var(--ink)]">{request.post.currentRevision.title}</p>
            <p className="mt-2 text-sm text-[color:var(--muted-ink)]">{request.message}</p>
            <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
              {request.requester.name} · {request.status}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
