import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { PostCard } from "@/components/posts/post-card";
import {
  getPostActionLabel,
  getPostTypeLabel,
  PostVisual,
} from "@/components/posts/post-visual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  formatPostConsumption,
  formatPostPublishedEditorial,
  formatPostPublishedDate,
  formatPostPublishedTime,
  formatPostPublishedStamp,
  formatPostViews,
} from "@/lib/post-metrics";
import { siteConfig } from "@/lib/site";
import type { PostRecord } from "@/lib/types";
import { getHomePageData } from "@/server/data/repository";

export default async function HomePage() {
  const { featured, latestVideos, latestWritings, categories, topDiscussions } =
    await getHomePageData();

  if (!featured) {
    return null;
  }

  const remainingWritings = latestWritings.filter((post) => post.id !== featured.id);
  const leadWriting = remainingWritings[0] ?? latestWritings[0] ?? featured;
  const writingHighlights = Array.from(
    new Map([leadWriting, ...remainingWritings].map((post) => [post.id, post])).values(),
  ).slice(0, 3);
  const videoHighlights = latestVideos.slice(0, 3);
  const discussionHighlights = topDiscussions.slice(0, 3);
  const documentSpotlight = latestWritings.find((post) => post.type === "DOCUMENT");
  const recentDispatches = Array.from(
    new Map([featured, ...latestWritings, ...latestVideos].map((post) => [post.id, post])).values(),
  ).slice(0, 4);

  return (
    <div className="mx-auto flex max-w-[92rem] flex-col gap-14 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.18fr)_minmax(22rem,0.82fr)]">
        <Card className="overflow-hidden p-0">
          <div className="grid gap-6 p-6 sm:p-8 xl:grid-cols-[minmax(0,0.94fr)_minmax(21rem,1.06fr)] xl:items-start">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                  Editorial journal
                </span>
                <span className="text-[0.68rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                  Lead story
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge>Featured</Badge>
                {featured.categories.slice(0, 2).map((category) => (
                  <Badge key={category.id}>{category.name}</Badge>
                ))}
              </div>

              <div className="space-y-4">
                <h1 className="max-w-[14ch] font-[family-name:var(--font-display)] text-[clamp(1.55rem,2.3vw,2.55rem)] leading-[1.03] tracking-[-0.035em] text-[color:var(--ink)]">
                  {featured.currentRevision.title}
                </h1>

                {featured.currentRevision.subtitle ? (
                  <p className="max-w-[36rem] text-[0.94rem] leading-7 text-[color:var(--muted-ink)]">
                    {featured.currentRevision.subtitle}
                  </p>
                ) : null}

                {featured.currentRevision.excerpt ? (
                  <p className="max-w-[36rem] text-[0.9rem] leading-7 text-[color:var(--muted-ink)]">
                    {featured.currentRevision.excerpt}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[color:var(--line)] pt-4 text-sm text-[color:var(--muted-ink)]">
                  <p className="truncate whitespace-nowrap font-medium text-[color:var(--ink)]">
                    {featured.author.name}
                  </p>
                  <span className="hidden text-[color:var(--line)] sm:inline">•</span>
                  <p className="text-[0.82rem]">
                    {formatPostPublishedEditorial(featured, featured.locale)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <MetaChip
                  label={featured.type === "VIDEO" ? "Watch" : "Read"}
                  value={formatPostConsumption(featured, featured.locale)}
                />
                <MetaChip label="Views" value={formatPostViews(featured, featured.locale)} />
                <MetaChip label="Format" value={getPostTypeLabel(featured.type)} />
              </div>

              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link href={`/post/${featured.slug}`}>
                    Read lead story
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/posts">Browse latest posts</Link>
                </Button>
              </div>
            </div>

            <div className="space-y-4 xl:pt-1">
              <Link href={`/post/${featured.slug}`}>
                <PostVisual
                  aspectClassName="aspect-[16/10] sm:aspect-[5/4] xl:aspect-[6/5]"
                  post={featured}
                />
              </Link>

              <div className="grid gap-3 sm:grid-cols-3">
                <InfoCard
                  label="Published"
                  value={formatPostPublishedDate(featured, featured.locale)}
                />
                <InfoCard label="Time" value={formatPostPublishedTime(featured, featured.locale)} />
                <InfoCard
                  label="Editorial profile"
                  value={`${featured.author.name} · ${formatPostPublishedStamp(featured, featured.locale)}`}
                />
              </div>
            </div>
          </div>
        </Card>

        <div className="grid gap-5">
          <Card className="overflow-hidden p-0">
            <div className="border-b border-[color:var(--line)] px-5 py-4 sm:px-6">
              <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
                Recent dispatches
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(1.45rem,1.8vw,2rem)] leading-[1.08] text-[color:var(--ink)]">
                Latest from the publication
              </h2>
            </div>

            <div className="divide-y divide-[color:var(--line)]">
              {recentDispatches.map((post) => (
                <DispatchItem key={post.id} post={post} />
              ))}
            </div>
          </Card>

          {documentSpotlight ? (
            <Card className="p-5 sm:p-6">
              <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
                Document spotlight
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(1.55rem,1.9vw,2rem)] leading-[1.08] text-[color:var(--ink)]">
                <Link href={`/post/${documentSpotlight.slug}`}>
                  {documentSpotlight.currentRevision.title}
                </Link>
              </h2>
              <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">
                {documentSpotlight.currentRevision.subtitle ?? documentSpotlight.currentRevision.excerpt}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[color:var(--muted-ink)]">
                <span className="font-medium text-[color:var(--ink)]">{documentSpotlight.author.name}</span>
                <span>{formatPostPublishedStamp(documentSpotlight, documentSpotlight.locale)}</span>
              </div>
              <Link
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--accent-strong)]"
                href={`/post/${documentSpotlight.slug}`}
              >
                {getPostActionLabel(documentSpotlight.type)}
                <ArrowRight className="size-4" />
              </Link>
            </Card>
          ) : null}

          <Card className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-[color:var(--accent)] p-3 text-white/95">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
                  Editorial note
                </p>
                <p className="font-semibold text-[color:var(--ink)]">A steadier front page</p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-7 text-[color:var(--muted-ink)]">
              This homepage now puts the lead story first, keeps new posts in one
              readable stream, and avoids oversized side columns that make cards feel broken.
            </p>
          </Card>
        </div>
      </section>

      <section className="grid gap-5">
        <SectionHeading
          actionHref="/posts"
          actionLabel="Browse all posts"
          eyebrow="Explore subjects"
          title="Browse by subject"
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <Link
              className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-5 py-5 transition hover:border-[color:var(--accent)] hover:bg-[color:var(--paper-elevated)]"
              href={`/category/${category.slug}`}
              key={category.id}
            >
              <p className="font-semibold text-[color:var(--ink)]">{category.name}</p>
              <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                {category.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {writingHighlights.length ? (
        <section className="grid gap-5">
          <SectionHeading
            actionHref="/posts"
            actionLabel="View all writing"
            eyebrow="Latest writing"
            title="Recent essays and documents"
          />

          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {writingHighlights.map((post) => (
              <PostCard key={post.id} locale={post.locale} post={post} />
            ))}
          </div>
        </section>
      ) : null}

      {videoHighlights.length ? (
        <section className="grid gap-5">
          <SectionHeading
            actionHref="/videos"
            actionLabel="View all videos"
            eyebrow="Video conversations"
            title="Recent video discussions"
          />

          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {videoHighlights.map((post) => (
              <PostCard key={post.id} locale={post.locale} post={post} />
            ))}
          </div>
        </section>
      ) : null}

      {discussionHighlights.length ? (
        <section className="grid gap-5">
          <SectionHeading
            actionHref="/posts"
            actionLabel="Browse all posts"
            eyebrow="Public discussion"
            title="Stories readers are already responding to"
          />

          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {discussionHighlights.map((post) => (
              <PostCard key={post.id} locale={post.locale} post={post} />
            ))}
          </div>

          <Card className="p-5 sm:p-6">
            <div className="grid gap-3 lg:grid-cols-3">
              <NoteCard text="Readers should understand the title, timestamp, and format before they click." />
              <NoteCard text="Images, videos, and documents stay inside one consistent editorial card system." />
              <NoteCard text="Discussion should stay attached to the story it is answering, not drift away from it." />
            </div>
          </Card>
        </section>
      ) : null}

      <section className="grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <Card className="p-6 sm:p-7">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Publication approach
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(1.75rem,2.1vw,2.45rem)] leading-[1.08] text-[color:var(--ink)]">
            {siteConfig.name} is designed to read like one publication, not many unrelated widgets
          </h2>
          <p className="mt-4 text-[0.96rem] leading-8 text-[color:var(--muted-ink)]">
            The homepage should feel closer to an international journal or thoughtful
            author blog: strong lead story, clear recent posts, readable cards, and less
            empty space fighting the content.
          </p>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <InfoPanel
            title="Clearer story hierarchy"
            text="Lead stories carry the strongest typography, while the rest of the page settles into calmer card grids."
          />
          <InfoPanel
            title="Balanced media cards"
            text="Video, image, and document posts share one readable structure instead of pulling the layout apart."
          />
          <InfoPanel
            title="Real metadata stays visible"
            text="Author, date, read time, and view count remain attached to every card so posts feel complete."
          />
          <InfoPanel
            title="Lighter front page rhythm"
            text="The homepage avoids giant headings and overextended columns that make the interface feel damaged."
          />
        </div>
      </section>
    </div>
  );
}

function MetaChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-3.5 py-2 text-[0.82rem] text-[color:var(--muted-ink)]">
      <span className="text-[0.62rem] uppercase tracking-[0.2em] text-[color:var(--muted-ink)]">
        {label}
      </span>
      <span className="font-medium text-[color:var(--ink)]">
        {value}
      </span>
    </span>
  );
}

function SectionHeading({
  eyebrow,
  title,
  actionHref,
  actionLabel,
}: {
  eyebrow: string;
  title: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(1.6rem,2vw,2.25rem)] leading-[1.08] text-[color:var(--ink)]">
          {title}
        </h2>
      </div>

      {actionHref && actionLabel ? (
        <Button asChild variant="ghost">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      ) : null}
    </div>
  );
}

function DispatchItem({ post }: { post: PostRecord }) {
  return (
    <article className="px-5 py-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{getPostTypeLabel(post.type)}</Badge>
        {post.categories.slice(0, 1).map((category) => (
          <Badge key={category.id}>{category.name}</Badge>
        ))}
      </div>

      <div className="mt-3 space-y-2.5">
        <h3 className="font-[family-name:var(--font-display)] text-[clamp(1.2rem,1.45vw,1.55rem)] leading-[1.1] text-[color:var(--ink)]">
          <Link href={`/post/${post.slug}`}>{post.currentRevision.title}</Link>
        </h3>
        <p className="line-clamp-2 text-sm leading-6 text-[color:var(--muted-ink)]">
          {post.currentRevision.subtitle ?? post.currentRevision.excerpt}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[0.82rem] text-[color:var(--muted-ink)]">
        <span className="font-medium text-[color:var(--ink)]">{post.author.name}</span>
        <span>{formatPostPublishedStamp(post, post.locale)}</span>
      </div>
    </article>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.25rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] p-4">
      <p className="text-[0.68rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
        {label}
      </p>
      <p className="mt-2 text-[0.88rem] font-semibold leading-6 text-[color:var(--ink)]">{value}</p>
    </div>
  );
}

function NoteCard({ text }: { text: string }) {
  return (
    <div className="rounded-[1.2rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] p-4">
      <p className="text-sm leading-6 text-[color:var(--muted-ink)]">{text}</p>
    </div>
  );
}

function InfoPanel({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <Card className="p-5 sm:p-6">
      <p className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
        {title}
      </p>
      <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">{text}</p>
    </Card>
  );
}
