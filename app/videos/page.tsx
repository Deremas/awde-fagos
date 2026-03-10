import { PostCard } from "@/components/posts/post-card";
import { getPostsByType } from "@/server/data/repository";

export default async function VideosPage() {
  const videos = await getPostsByType("VIDEO");

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <div className="mb-8 max-w-3xl space-y-3">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Videos
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[color:var(--ink)]">
          Published video discussions with editorial framing
        </h1>
        <p className="text-lg leading-8 text-[color:var(--muted-ink)]">
          YouTube-backed posts that preserve context, notes, and review workflow.
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {videos.map((post) => (
          <PostCard key={post.id} locale={post.locale} post={post} />
        ))}
      </div>
    </div>
  );
}
