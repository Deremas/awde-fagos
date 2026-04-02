import { PostCard } from "@/components/posts/post-card";
import { getPublishedPosts } from "@/server/data/repository";

export default async function PostsPage() {
  const posts = (await getPublishedPosts()).filter((post) => post.type !== "VIDEO");

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="mx-auto max-w-[760px] space-y-4">
        <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Writings
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.4rem,4vw,4rem)] leading-[0.96] tracking-[-0.04em] text-[color:var(--ink)]">
          Essays, documents, and editorial writing.
        </h1>
        <p className="text-[1.02rem] leading-8 text-[color:var(--muted-ink)]">
          A calmer archive for long-form reading, revision-aware documents, and multilingual publication.
        </p>
      </section>

      <section className="mt-10 grid gap-5 lg:grid-cols-2">
        {posts.map((post) => (
          <PostCard key={post.id} locale={post.locale} post={post} />
        ))}
      </section>
    </div>
  );
}
