import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";

import { PostVisual, getPostTypeLabel } from "@/components/posts/post-visual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  formatPostConsumption,
  formatPostPublishedDate,
} from "@/lib/post-metrics";
import type { PostRecord } from "@/lib/types";
import { getHomePageData } from "@/server/data/repository";

export default async function HomePage() {
  const { featured, latestVideos, latestWritings, settings } = await getHomePageData();

  if (!featured) {
    return null;
  }

  const featuredPost = featured.type === "VIDEO"
    ? latestWritings[0] ?? featured
    : featured;
  const writings = latestWritings.filter((post) => post.id !== featuredPost.id).slice(0, 4);
  const videos = settings.featureFlags.videoPublishing ? latestVideos.slice(0, 4) : [];

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-14 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="mx-auto flex max-w-[760px] flex-col items-start gap-6 text-left">
        <p className="text-[0.74rem] uppercase tracking-[0.28em] text-[color:var(--muted-ink)]">
          Editorial publication
        </p>
        <div className="space-y-4">
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(3rem,7vw,5.6rem)] leading-[0.92] tracking-[-0.05em] text-[color:var(--ink)]">
            Awde Fagos
          </h1>
          <p className="max-w-[38rem] text-[1.08rem] leading-8 text-[color:var(--muted-ink)]">
            Multilingual essays, videos, and public reasoning.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/posts">Browse writings</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/videos">Watch discussions</Link>
          </Button>
        </div>
      </section>

      <section className="space-y-5">
        <SectionHeading eyebrow="Featured post" title="Lead story" />
        <Card className="overflow-hidden p-0">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div className="order-2 flex flex-col justify-between p-6 sm:p-8 lg:order-1 lg:p-10">
              <div className="space-y-5">
                <div className="flex flex-wrap gap-2">
                  <Badge>{getPostTypeLabel(featuredPost.type)}</Badge>
                  {featuredPost.categories.slice(0, 2).map((category) => (
                    <Badge key={category.id} variant="tag">
                      {category.name}
                    </Badge>
                  ))}
                </div>
                <div className="space-y-4">
                  <h2 className="max-w-[18ch] font-[family-name:var(--font-display)] text-[clamp(2rem,3vw,3.2rem)] leading-[0.98] tracking-[-0.04em] text-[color:var(--ink)]">
                    {featuredPost.currentRevision.title}
                  </h2>
                  <p className="max-w-[38rem] text-[1rem] leading-8 text-[color:var(--muted-ink)]">
                    {featuredPost.currentRevision.excerpt ?? featuredPost.currentRevision.subtitle}
                  </p>
                  <p className="text-sm text-[color:var(--muted-ink)]">
                    <span className="font-medium text-[color:var(--ink)]">{featuredPost.author.name}</span>
                    {" · "}
                    {formatPostConsumption(featuredPost, featuredPost.locale)}
                  </p>
                </div>
              </div>
              <Link
                className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[color:var(--accent)]"
                href={`/post/${featuredPost.slug}`}
              >
                Read article
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <Link className="order-1 block p-4 sm:p-5 lg:order-2" href={`/post/${featuredPost.slug}`}>
              <PostVisual
                aspectClassName="aspect-[16/10] lg:aspect-[5/4]"
                post={featuredPost}
              />
            </Link>
          </div>
        </Card>
      </section>

      <section className="space-y-5">
        <SectionHeading eyebrow="Latest content" title="Latest writings and videos" />
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="p-6 sm:p-7">
            <SectionLabel label="Latest writings" />
            <div className="mt-5 divide-y divide-[color:var(--line)]">
              {writings.map((post) => (
                <ArchiveListItem key={post.id} post={post} />
              ))}
            </div>
          </Card>

          <Card className="p-6 sm:p-7">
            <SectionLabel label="Latest videos" />
            {videos.length ? (
              <div className="mt-5 divide-y divide-[color:var(--line)]">
                {videos.map((post) => (
                  <ArchiveListItem key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-[14px] border border-dashed border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-5 text-sm text-[color:var(--muted-ink)]">
                Video publishing is currently paused. Recent essays remain available in the writings archive.
              </div>
            )}
          </Card>
        </div>
      </section>
    </div>
  );
}

function ArchiveListItem({ post }: { post: PostRecord }) {
  return (
    <article className="py-4 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
            {post.type === "VIDEO" ? (
              <span className="inline-flex items-center gap-1.5">
                <Play className="size-3.5" />
                Video
              </span>
            ) : (
              "Writing"
            )}
          </p>
          <h3 className="font-[family-name:var(--font-display)] text-[1.45rem] leading-[1.05] text-[color:var(--ink)]">
            <Link href={`/post/${post.slug}`}>{post.currentRevision.title}</Link>
          </h3>
          <p className="text-sm text-[color:var(--muted-ink)]">
            {post.author.name}
            {" · "}
            {formatPostPublishedDate(post, post.locale)}
          </p>
        </div>
        <ArrowRight className="mt-1 size-4 shrink-0 text-[color:var(--muted-ink)]" />
      </div>
    </article>
  );
}

function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
        {eyebrow}
      </p>
      <h2 className="font-[family-name:var(--font-display)] text-[clamp(1.8rem,2vw,2.5rem)] leading-[1.02] text-[color:var(--ink)]">
        {title}
      </h2>
    </div>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
      {label}
    </p>
  );
}
