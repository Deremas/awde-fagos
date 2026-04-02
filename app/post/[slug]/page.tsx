import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CommentThread } from "@/components/posts/comment-thread";
import { ContentRenderer } from "@/components/posts/content-renderer";
import { PostCard } from "@/components/posts/post-card";
import { ReactionBar } from "@/components/posts/reaction-bar";
import { PostViewTracker } from "@/components/posts/post-view-tracker";
import { PostVisual, getPostTypeLabel } from "@/components/posts/post-visual";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getCurrentSession } from "@/lib/auth";
import {
  formatPostConsumption,
  formatPostPublishedDate,
} from "@/lib/post-metrics";
import type { PostRecord } from "@/lib/types";
import { absoluteUrl } from "@/lib/utils";
import {
  getCommentsForPost,
  getPostBySlug,
  getPublishedPosts,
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
  const [comments, siteSettings, viewerReaction, publishedPosts] = await Promise.all([
    getCommentsForPost(post.id),
    getPublicSiteSettings(),
    getViewerReactionForPost(post.id, session?.user?.id),
    getPublishedPosts(),
  ]);
  const canReact = Boolean(session?.user) && siteSettings.featureFlags.reactions;
  const canComment = Boolean(session?.user) && siteSettings.commentsEnabled;
  const postPath = `/post/${post.slug}`;
  const discussionPath = `${postPath}#discussion`;
  const relatedPosts = publishedPosts
    .filter((candidate) => candidate.id !== post.id)
    .sort((left, right) => scoreRelatedPost(right, post) - scoreRelatedPost(left, post))
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <PostViewTracker postId={post.id} />

      <article className="mx-auto max-w-[720px] space-y-10">
        <header className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <Badge>{getPostTypeLabel(post.type)}</Badge>
            {post.categories.map((category) => (
              <Badge key={category.id} variant="tag">
                {category.name}
              </Badge>
            ))}
          </div>

          <div className="space-y-4">
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.6rem,5vw,4.8rem)] leading-[0.95] tracking-[-0.05em] text-[color:var(--ink)]">
              {post.currentRevision.title}
            </h1>
            {post.currentRevision.subtitle ? (
              <p className="text-[1.12rem] leading-8 text-[color:var(--muted-ink)]">
                {post.currentRevision.subtitle}
              </p>
            ) : null}
            <p className="text-sm text-[color:var(--muted-ink)]">
              <span className="font-medium text-[color:var(--ink)]">{post.author.name}</span>
              {" · "}
              {formatPostPublishedDate(post, post.locale)}
              {" · "}
              {formatPostConsumption(post, post.locale)}
            </p>
          </div>

          <PostVisual
            aspectClassName="aspect-[16/10]"
            post={post}
          />
        </header>

        <ContentRenderer html={post.currentRevision.contentHtml} />

        {post.currentRevision.attachments.length ? (
          <Card className="p-6">
            <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
              Attachments
            </p>
            <div className="mt-4 grid gap-3">
              {post.currentRevision.attachments.map((attachment) => (
                <Link
                  className="rounded-[14px] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-sm text-[color:var(--ink)] transition hover:border-[color:var(--accent)]"
                  href={attachment.url}
                  key={attachment.id}
                >
                  {attachment.label}
                </Link>
              ))}
            </div>
          </Card>
        ) : null}

        {post.tags.length ? (
          <section className="space-y-3">
            <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
              Tags
            </p>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link href={`/tag/${tag.slug}`} key={tag.id}>
                  <Badge variant="tag">{tag.name}</Badge>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {siteSettings.featureFlags.reactions ? (
          <ReactionBar
            canReact={canReact}
            locale={post.locale}
            postId={post.id}
            postPath={postPath}
            reactions={post.reactions}
            viewerReaction={viewerReaction}
          />
        ) : null}

        <section className="space-y-4" id="discussion">
          <div className="space-y-2">
            <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
              Comments
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-[2rem] leading-[1.02] text-[color:var(--ink)]">
              Discussion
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
            showRoleBadges={siteSettings.featureFlags.roleBadges}
          />
        </section>

        <Card className="p-6 sm:p-7">
          <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
            Author
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-[1.85rem] leading-[1.02] text-[color:var(--ink)]">
            {post.author.name}
          </h2>
          <p className="mt-4 text-[1rem] leading-8 text-[color:var(--muted-ink)]">
            {post.author.bio}
          </p>
        </Card>
      </article>

      {relatedPosts.length ? (
        <section className="mt-16 space-y-5">
          <div className="mx-auto max-w-[720px] space-y-2">
            <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
              Related posts
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-[2.1rem] leading-[1.02] text-[color:var(--ink)]">
              Continue reading
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {relatedPosts.map((relatedPost) => (
              <PostCard key={relatedPost.id} locale={relatedPost.locale} post={relatedPost} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function scoreRelatedPost(candidate: PostRecord, currentPost: PostRecord) {
  const sharedCategories = candidate.categories.filter((category) =>
    currentPost.categories.some((currentCategory) => currentCategory.id === category.id),
  ).length;
  const sharedTags = candidate.tags.filter((tag) =>
    currentPost.tags.some((currentTag) => currentTag.id === tag.id),
  ).length;
  const publishedAt = candidate.publishedAt ?? candidate.currentRevision.createdAt;

  return sharedCategories * 10 + sharedTags * 5 + publishedAt.getTime() / 1_000_000_000_000;
}
