import { PostCard } from "@/components/posts/post-card";
import { searchPublicPosts } from "@/server/data/repository";

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams;
  const results = await searchPublicPosts(q);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <div className="mb-8 max-w-3xl space-y-3">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Search
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[color:var(--ink)]">
          Search the public archive
        </h1>
        <p className="text-lg leading-8 text-[color:var(--muted-ink)]">
          Searching title, abstract, body text, tags, and categories.
        </p>
      </div>
      {q ? (
        <p className="mb-6 text-sm text-[color:var(--muted-ink)]">
          {results.length} result(s) for{" "}
          <span className="font-semibold text-[color:var(--ink)]">{q}</span>
        </p>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-3">
        {results.map((post) => (
          <PostCard key={post.id} locale={post.locale} post={post} />
        ))}
      </div>
    </div>
  );
}
