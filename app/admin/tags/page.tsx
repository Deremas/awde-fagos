import { Card } from "@/components/ui/card";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function TagsPage() {
  const snapshot = await getAdminSnapshot();

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {snapshot.tags.map((tag) => (
        <Card className="p-5" key={tag.id}>
          <p className="font-semibold text-[color:var(--ink)]">{tag.name}</p>
          <p className="mt-2 text-sm text-[color:var(--muted-ink)]">{tag.slug}</p>
        </Card>
      ))}
    </div>
  );
}
