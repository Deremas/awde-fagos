import { PostCard } from "@/components/posts/post-card";
import { getPublishedPosts } from "@/server/data/repository";

export default async function PostsPage() {
  const posts = (await getPublishedPosts()).filter((post) => post.type !== "VIDEO");

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <div className="mb-8 max-w-3xl space-y-3">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Writings
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[color:var(--ink)]">
          Essays, documents, and long-form editorial work
        </h1>
        <p className="text-lg leading-8 text-[color:var(--muted-ink)]">
          Articles and document-first releases that keep argument, citation, and
          revision history visible.
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.id} locale={post.locale} post={post} />
        ))}
      </div>
    </div>
  );
}
