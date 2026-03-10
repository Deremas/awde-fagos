import { Card } from "@/components/ui/card";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function SettingsPage() {
  const snapshot = await getAdminSnapshot();

  return (
    <Card className="p-6">
      <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
        Site settings
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
          <p className="font-semibold text-[color:var(--ink)]">Title</p>
          <p className="mt-2 text-sm text-[color:var(--muted-ink)]">{snapshot.settings.siteTitle}</p>
        </div>
        <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
          <p className="font-semibold text-[color:var(--ink)]">Comments</p>
          <p className="mt-2 text-sm text-[color:var(--muted-ink)]">
            {snapshot.settings.commentsEnabled ? "Enabled" : "Disabled"}
          </p>
        </div>
      </div>
    </Card>
  );
}
