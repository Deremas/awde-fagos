import { Card } from "@/components/ui/card";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function CategoriesPage() {
  const snapshot = await getAdminSnapshot();

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {snapshot.categories.map((category) => (
        <Card className="p-5" key={category.id}>
          <p className="font-semibold text-[color:var(--ink)]">{category.name}</p>
          <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
            {category.description}
          </p>
        </Card>
      ))}
    </div>
  );
}
