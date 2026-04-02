import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PostVisual, getPostTypeLabel } from "@/components/posts/post-visual";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  formatPostConsumption,
  formatPostPublishedDate,
} from "@/lib/post-metrics";
import type { LocaleCode, PostRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PostCard({
  locale,
  post,
  variant = "default",
}: {
  locale: LocaleCode;
  post: PostRecord;
  variant?: "default" | "feature" | "video";
}) {
  if (variant === "video") {
    return (
      <Card className="group flex h-full flex-col overflow-hidden p-0 transition duration-200 hover:-translate-y-[3px]">
        <Link className="block p-4 pb-0" href={`/post/${post.slug}`}>
          <PostVisual aspectClassName="aspect-[16/10]" post={post} />
        </Link>
        <div className="flex flex-1 flex-col gap-4 p-5">
          <div className="space-y-3">
            <h3 className="font-[family-name:var(--font-display)] text-[1.45rem] leading-[1.08] text-[color:var(--ink)]">
              <Link href={`/post/${post.slug}`}>{post.currentRevision.title}</Link>
            </h3>
            <p className="line-clamp-2 text-sm leading-7 text-[color:var(--muted-ink)]">
              {post.currentRevision.subtitle ?? post.currentRevision.excerpt}
            </p>
          </div>
          <p className="mt-auto text-sm text-[color:var(--muted-ink)]">
            <span className="font-medium text-[color:var(--ink)]">{post.author.name}</span>
            {" · "}
            {formatPostConsumption(post, locale)}
          </p>
        </div>
      </Card>
    );
  }

  if (variant === "feature") {
    return (
      <Card className="group h-full overflow-hidden p-0 transition duration-200 hover:-translate-y-[3px]">
        <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]">
          <div className="flex flex-col gap-5 p-6 sm:p-8">
            <div className="flex flex-wrap gap-2">
              <Badge>{getPostTypeLabel(post.type)}</Badge>
              {post.categories.slice(0, 2).map((category) => (
                <Badge key={category.id} variant="tag">
                  {category.name}
                </Badge>
              ))}
            </div>
            <div className="space-y-3">
              <h3 className="font-[family-name:var(--font-display)] text-[clamp(1.9rem,2.4vw,2.7rem)] leading-[1.02] text-[color:var(--ink)]">
                <Link href={`/post/${post.slug}`}>{post.currentRevision.title}</Link>
              </h3>
              <p className="text-[0.95rem] leading-8 text-[color:var(--muted-ink)]">
                {post.currentRevision.excerpt ?? post.currentRevision.subtitle}
              </p>
            </div>
            <p className="text-sm text-[color:var(--muted-ink)]">
              <span className="font-medium text-[color:var(--ink)]">{post.author.name}</span>
              {" · "}
              {formatPostPublishedDate(post, locale)}
              {" · "}
              {formatPostConsumption(post, locale)}
            </p>
            <Link
              className="inline-flex items-center gap-2 text-sm font-medium text-[color:var(--accent)]"
              href={`/post/${post.slug}`}
            >
              Read article
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <Link className="block p-4 pt-0 lg:p-4 lg:pl-0" href={`/post/${post.slug}`}>
            <PostVisual
              aspectClassName="aspect-[16/10] lg:aspect-[4/5]"
              className="h-full"
              post={post}
            />
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="group flex h-full flex-col p-5 transition duration-200 hover:-translate-y-[3px]">
      <div className="flex flex-wrap gap-2">
        {post.type !== "ARTICLE" ? <Badge>{getPostTypeLabel(post.type)}</Badge> : null}
        {post.tags.slice(0, 3).map((tag) => (
          <Link href={`/tag/${tag.slug}`} key={tag.id}>
            <Badge variant="tag">{tag.name}</Badge>
          </Link>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        <h3 className="font-[family-name:var(--font-display)] text-[1.55rem] leading-[1.08] text-[color:var(--ink)]">
          <Link href={`/post/${post.slug}`}>{post.currentRevision.title}</Link>
        </h3>
        <p className="line-clamp-2 text-[0.98rem] leading-7 text-[color:var(--muted-ink)]">
          {post.currentRevision.excerpt ?? post.currentRevision.subtitle}
        </p>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 border-t border-[color:var(--line)] pt-4 text-sm text-[color:var(--muted-ink)]">
        <p className="leading-7">
          <span className="font-medium text-[color:var(--ink)]">{post.author.name}</span>
          {" · "}
          {formatPostPublishedDate(post, locale)}
          {" · "}
          {formatPostConsumption(post, locale)}
        </p>
        <Link
          aria-label={`Open ${post.currentRevision.title}`}
          className={cn(
            "inline-flex shrink-0 items-center gap-2 font-medium text-[color:var(--accent)]",
            "transition group-hover:translate-x-0.5",
          )}
          href={`/post/${post.slug}`}
        >
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </Card>
  );
}
