import Link from "next/link";
import { FolderTree, LayoutList, Newspaper, Shield } from "lucide-react";

import { getCategoryUsage } from "@/lib/admin";
import { Button } from "@/components/ui/button";
import {
  AdminKeyValueGrid,
  AdminPageHeader,
  AdminPanel,
} from "@/components/admin/admin-ui";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function CategoriesPage() {
  const snapshot = await getAdminSnapshot();
  const categories = getCategoryUsage(snapshot);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/tags">Manage tags</Link>
          </Button>
        }
        description="Categories are admin-managed structural subjects. They should remain curated, reusable, and broad enough to support the publication rather than becoming disposable tags."
        eyebrow="Categories"
        title="Editorial subject structure and coverage"
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <AdminPanel
          description="Each category card shows how heavily it is being used across the current editorial inventory."
          eyebrow="Inventory"
          title="Category coverage"
        >
          <div className="grid gap-4 md:grid-cols-2">
            {categories.map((entry) => (
              <div
                className="rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                key={entry.category.id}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-[color:var(--ink)]">{entry.category.name}</p>
                  <span className="rounded-full border border-[color:var(--line)] bg-[color:var(--panel)] px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[color:var(--muted-ink)]">
                    Order {entry.category.order}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                  {entry.category.description}
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <MetaCard icon={Newspaper} label="Posts" value={entry.totalPosts} />
                  <MetaCard icon={LayoutList} label="Published" value={entry.publishedPosts} />
                  <MetaCard icon={FolderTree} label="Videos" value={entry.videos} />
                  <MetaCard icon={Shield} label="Members only" value={entry.membersOnly} />
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel
          description="Taxonomy management should stay governed and predictable."
          eyebrow="Guidance"
          title="Category rules"
        >
          <AdminKeyValueGrid
            items={[
              {
                label: "Many-to-many",
                value: "One post can belong to multiple categories.",
                hint: "This keeps subject grouping flexible without fragmenting the content model.",
              },
              {
                label: "Admin-managed",
                value: "Categories are curated, not crowd-generated.",
                hint: "Use tags for flexible labels and categories for structural navigation.",
              },
              {
                label: "Activation",
                value: categories.every((entry) => entry.category.isActive) ? "All active" : "Mixed state",
                hint: "Inactive categories can remain in history without disappearing from the schema.",
              },
              {
                label: "Discovery role",
                value: "Home, category pages, and search refinement.",
                hint: "Categories should help readers navigate broad subjects quickly.",
              },
            ]}
            columns={2}
          />
        </AdminPanel>
      </div>
    </div>
  );
}

function MetaCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Newspaper;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-[1.25rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-3">
      <div className="flex items-center gap-2 text-[color:var(--muted-ink)]">
        <Icon className="size-4" />
        <p className="text-[0.68rem] uppercase tracking-[0.18em]">{label}</p>
      </div>
      <p className="mt-2 text-xl font-semibold text-[color:var(--ink)]">{value}</p>
    </div>
  );
}
