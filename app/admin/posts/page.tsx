import { Card } from "@/components/ui/card";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function AdminPostsPage() {
  const snapshot = await getAdminSnapshot();

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-[color:var(--line)] px-6 py-5">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Posts
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl text-[color:var(--ink)]">
          Editorial inventory
        </h1>
      </div>
      <div className="divide-y divide-[color:var(--line)]">
        {snapshot.posts.map((post) => (
          <div className="grid gap-3 px-6 py-5 lg:grid-cols-[1.4fr_0.6fr_0.6fr_0.6fr]" key={post.id}>
            <div>
              <p className="font-semibold text-[color:var(--ink)]">{post.currentRevision.title}</p>
              <p className="mt-1 text-sm text-[color:var(--muted-ink)]">{post.author.name}</p>
            </div>
            <div className="text-sm text-[color:var(--muted-ink)]">{post.type}</div>
            <div className="text-sm text-[color:var(--muted-ink)]">{post.status}</div>
            <div className="text-sm text-[color:var(--muted-ink)]">{post.locale.toUpperCase()}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}
