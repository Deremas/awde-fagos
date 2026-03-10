import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { CommentThread } from "@/components/posts/comment-thread";
import { ContentRenderer } from "@/components/posts/content-renderer";
import { PostMeta } from "@/components/posts/post-meta";
import { ReactionBar } from "@/components/posts/reaction-bar";
import { PostViewTracker } from "@/components/posts/post-view-tracker";
import { getPostActionLabel, getPostTypeLabel, PostVisual } from "@/components/posts/post-visual";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getCurrentSession } from "@/lib/auth";
import {
  formatPostConsumption,
  formatPostPublishedEditorial,
  formatPostViews,
} from "@/lib/post-metrics";
import { absoluteUrl } from "@/lib/utils";
import {
  getCommentsForPost,
  getPostBySlug,
  getPublicSiteSettings,
  getViewerReactionForPost,
} from "@/server/data/repository";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {};
  }

  return {
    title: post.currentRevision.title,
    description: post.currentRevision.excerpt,
    openGraph: {
      title: post.currentRevision.title,
      description: post.currentRevision.excerpt,
      url: absoluteUrl(`/post/${post.slug}`),
      images: [post.currentRevision.coverImageUrl ?? "/awde_fagos_logo.jpg"],
    },
  };
}

export default async function PostDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const session = await getCurrentSession();
  const [comments, siteSettings, viewerReaction] = await Promise.all([
    getCommentsForPost(post.id),
    getPublicSiteSettings(),
    getViewerReactionForPost(post.id, session?.user?.id),
  ]);
  const canReact = Boolean(session?.user);
  const canComment = Boolean(session?.user) && siteSettings.commentsEnabled;
  const publishedLine = formatPostPublishedEditorial(post, post.locale);
  const postPath = `/post/${post.slug}`;
  const discussionPath = `${postPath}#discussion`;

  return (
    <div className="mx-auto max-w-[88rem] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <PostViewTracker postId={post.id} />
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1.16fr)_minmax(22rem,0.84fr)]">
        <article className="space-y-8">
          <Card className="overflow-hidden p-0">
            <div className="grid gap-6 p-6 sm:p-8 lg:p-10 xl:grid-cols-[minmax(0,1.04fr)_minmax(21rem,0.96fr)] xl:items-start">
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  <Badge>{getPostTypeLabel(post.type)}</Badge>
                  {post.categories.map((category) => (
                    <Badge key={category.id}>{category.name}</Badge>
                  ))}
                </div>

                <div className="space-y-5">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <h1 className="max-w-[15ch] font-[family-name:var(--font-display)] text-[clamp(2.35rem,4.2vw,4.9rem)] leading-[0.96] tracking-[-0.045em] text-[color:var(--ink)]">
                      {post.currentRevision.title}
                    </h1>
                    <div className="max-w-[18rem] rounded-[1.35rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 py-3 xl:mt-1">
                      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                        Published
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[color:var(--ink)]">
                        {publishedLine}
                      </p>
                    </div>
                  </div>

                  {post.currentRevision.subtitle ? (
                    <p className="max-w-3xl text-[1.05rem] leading-8 text-[color:var(--muted-ink)]">
                      {post.currentRevision.subtitle}
                    </p>
                  ) : null}

                  {post.currentRevision.excerpt ? (
                    <p className="max-w-3xl text-[0.98rem] leading-8 text-[color:var(--muted-ink)]">
                      {post.currentRevision.excerpt}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm text-[color:var(--muted-ink)]">
                  <span className="truncate whitespace-nowrap font-medium text-[color:var(--ink)]">
                    {post.author.name}
                  </span>
                  <span>
                    {formatPostConsumption(post, post.locale)} · {formatPostViews(post, post.locale)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--accent-strong)]"
                    href="#discussion"
                  >
                    Jump to discussion
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>

              <PostVisual
                aspectClassName="aspect-[16/11] sm:aspect-[5/4] xl:aspect-[4/5]"
                post={post}
              />
            </div>
          </Card>

          <ContentRenderer html={post.currentRevision.contentHtml} />

          {post.currentRevision.attachments.length ? (
            <Card className="p-6 sm:p-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
                    Attachments
                  </p>
                  <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[color:var(--ink)]">
                    Download or open supporting material
                  </h2>
                </div>
                <span className="rounded-full border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                  {post.currentRevision.attachments.length}
                </span>
              </div>

              <div className="mt-5 grid gap-3">
                {post.currentRevision.attachments.map((attachment) => (
                  <Link
                    className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 py-4 text-sm font-medium text-[color:var(--ink)] transition hover:border-[color:var(--accent)]"
                    href={attachment.url}
                    key={attachment.id}
                  >
                    {attachment.label}
                  </Link>
                ))}
              </div>
            </Card>
          ) : null}

          <ReactionBar
            canReact={canReact}
            locale={post.locale}
            postId={post.id}
            postPath={postPath}
            reactions={post.reactions}
            viewerReaction={viewerReaction}
          />

          <section className="space-y-4" id="discussion">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
                Discussion
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl text-[color:var(--ink)]">
                Comments and replies
              </h2>
            </div>
            <CommentThread
              canComment={canComment}
              comments={comments}
              commentsEnabled={siteSettings.commentsEnabled}
              discussionPath={discussionPath}
              locale={post.locale}
              postId={post.id}
              postPath={postPath}
            />
          </section>
        </article>

        <aside className="space-y-6">
          <PostMeta locale={post.locale} post={post} />
          <Card className="p-6 sm:p-7">
            <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
              Tags
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link href={`/tag/${tag.slug}`} key={tag.id}>
                  <Badge variant="tag">{tag.name}</Badge>
                </Link>
              ))}
            </div>
          </Card>
          <Card className="p-6 sm:p-7">
            <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
              Workflow note
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl leading-tight text-[color:var(--ink)]">
              {getPostActionLabel(post.type)} with revision history preserved
            </h2>
            <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">
              Published content is anchored to a specific revision. Any further
              changes must move through an edit-request workflow before they replace
              the public revision.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
