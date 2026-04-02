import Link from "next/link";
import { Hash, Newspaper, PlaySquare, ScrollText } from "lucide-react";

import { getTagUsage } from "@/lib/admin";
import { Button } from "@/components/ui/button";
import {
  AdminKeyValueGrid,
  AdminPageHeader,
  AdminPanel,
} from "@/components/admin/admin-ui";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function TagsPage() {
  const snapshot = await getAdminSnapshot();
  const tags = getTagUsage(snapshot);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/categories">Manage categories</Link>
          </Button>
        }
        description="Tags are the fast-moving discovery layer. They should stay flexible enough for search and topical grouping without replacing the category system."
        eyebrow="Tags"
        title="Topic labels, reuse, and search support"
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
        <AdminPanel
          description="This view shows which tags are carrying editorial meaning versus sitting unused."
          eyebrow="Usage"
          title="Tag distribution"
        >
          <div className="space-y-4">
            {tags.map((entry) => (
              <div
                className="rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                key={entry.tag.id}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-semibold text-[color:var(--ink)]">{entry.tag.name}</p>
                    <p className="mt-1 text-sm text-[color:var(--muted-ink)]">{entry.tag.slug}</p>
                  </div>
                  <span className="rounded-full border border-[color:var(--line)] bg-[color:var(--panel)] px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[color:var(--muted-ink)]">
                    {entry.totalPosts} posts
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <TagMetaCard icon={Newspaper} label="Published" value={entry.publishedPosts} />
                  <TagMetaCard icon={PlaySquare} label="Videos" value={entry.videos} />
                  <TagMetaCard icon={ScrollText} label="Documents" value={entry.documents} />
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel
          description="This page should help staff keep tags useful rather than noisy."
          eyebrow="Guidance"
          title="Tag management rules"
        >
          <AdminKeyValueGrid
            items={[
              {
                label: "Purpose",
                value: "Tags support discovery, search, and topical grouping.",
                hint: "They are intentionally more flexible than categories.",
              },
              {
                label: "Governance",
                value: "Still admin-managed in this console.",
                hint: "That keeps spelling, duplication, and slug drift under control.",
              },
              {
                label: "Search role",
                value: "Tags can be queried alongside title and content text.",
                hint: "The repository layer already includes tag names in fallback search.",
              },
              {
                label: "Ideal behavior",
                value: "Reusable, specific, and not redundant with categories.",
                hint: "Use tags for topics like Darwin, Cosmology, or AI Ethics.",
              },
            ]}
            columns={2}
          />
        </AdminPanel>
      </div>
    </div>
  );
}

function TagMetaCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Hash;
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
