import { PostCard } from "@/components/posts/post-card";
import { FeatureUnavailable } from "@/components/site/feature-unavailable";
import { getPostsByType, getPublicSiteSettings } from "@/server/data/repository";

export default async function VideosPage() {
  const siteSettings = await getPublicSiteSettings();

  if (!siteSettings.featureFlags.videoPublishing) {
    return (
      <FeatureUnavailable
        actionHref="/posts"
        actionLabel="Browse writings"
        title="Video publishing is currently turned off"
        description="Dedicated video posts are disabled right now. The rest of the publication remains available through the writings archive."
      />
    );
  }

  const videos = await getPostsByType("VIDEO");

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="mx-auto max-w-[760px] space-y-4">
        <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Videos
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.4rem,4vw,4rem)] leading-[0.96] tracking-[-0.04em] text-[color:var(--ink)]">
          A quieter video library for public discussion.
        </h1>
        <p className="text-[1.02rem] leading-8 text-[color:var(--muted-ink)]">
          Conversations are published with editorial framing, durable metadata, and the same reading-first structure as the writing archive.
        </p>
      </section>

      <section className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {videos.map((post) => (
          <PostCard key={post.id} locale={post.locale} post={post} variant="video" />
        ))}
      </section>
    </div>
  );
}
