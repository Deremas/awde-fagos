import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getPostActionLabel, getPostTypeLabel, PostVisual } from "@/components/posts/post-visual";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  formatPostConsumption,
  formatPostPublishedEditorial,
  formatPostViews,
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
  variant?: "default" | "feature";
}) {
  const actionLabel = getPostActionLabel(post.type);
  const typeLabel = getPostTypeLabel(post.type);
  const categories = post.categories.slice(0, variant === "feature" ? 3 : 2);
  const editorialStamp = formatPostPublishedEditorial(post, locale);
  const consumptionLabel = formatPostConsumption(post, locale);
  const viewLabel = formatPostViews(post, locale);

  if (variant === "feature") {
    return (
      <Card className="group h-full overflow-hidden p-0">
        <div className="grid h-full gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(20rem,1.05fr)]">
          <div className="flex flex-col gap-5 p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{typeLabel}</Badge>
              {categories.map((category) => (
                <Badge key={category.id}>{category.name}</Badge>
              ))}
            </div>

            <div className="space-y-3">
              <h3 className="max-w-[17ch] font-[family-name:var(--font-display)] text-[clamp(1.95rem,2.5vw,2.85rem)] leading-[1.02] tracking-[-0.035em] text-[color:var(--ink)]">
                <Link href={`/post/${post.slug}`}>{post.currentRevision.title}</Link>
              </h3>
              <p className="text-[0.66rem] uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                {editorialStamp}
              </p>

              {post.currentRevision.subtitle ? (
                <p className="max-w-2xl text-[0.98rem] leading-7 text-[color:var(--muted-ink)]">
                  {post.currentRevision.subtitle}
                </p>
              ) : null}

              {post.currentRevision.excerpt ? (
                <p className="max-w-2xl text-[0.94rem] leading-7 text-[color:var(--muted-ink)]">
                  {post.currentRevision.excerpt}
                </p>
              ) : null}
            </div>

            <div className="mt-auto flex flex-col gap-4 border-t border-[color:var(--line)] pt-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0 space-y-3 text-[color:var(--muted-ink)]">
                <p className="truncate whitespace-nowrap text-[0.98rem] font-medium text-[color:var(--ink)]">
                  {post.author.name}
                </p>
                <div className="flex flex-wrap gap-2">
                  <MetricChip>{consumptionLabel}</MetricChip>
                  <MetricChip>{viewLabel}</MetricChip>
                </div>
              </div>
              <Link
                className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[color:var(--accent-strong)]"
                href={`/post/${post.slug}`}
              >
                {actionLabel}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          <Link className="block p-5 pt-0 lg:p-5 lg:pl-0" href={`/post/${post.slug}`}>
            <PostVisual
              aspectClassName="aspect-[16/10] h-full min-h-[18rem] lg:aspect-auto lg:min-h-full"
              className="h-full"
              post={post}
            />
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="group flex h-full flex-col overflow-hidden p-0">
      <Link className="block p-5 pb-0" href={`/post/${post.slug}`}>
        <PostVisual post={post} />
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-5 pt-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{typeLabel}</Badge>
          {categories.map((category) => (
            <Badge key={category.id}>{category.name}</Badge>
          ))}
        </div>

        <div className="space-y-3">
          <h3
            className={cn(
              "font-[family-name:var(--font-display)] text-[clamp(1.45rem,1.7vw,1.9rem)] leading-[1.08] tracking-[-0.03em] text-[color:var(--ink)]",
              post.currentRevision.subtitle ? "line-clamp-3" : "line-clamp-2",
            )}
          >
            <Link href={`/post/${post.slug}`}>{post.currentRevision.title}</Link>
          </h3>
          <p className="text-[0.64rem] uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
            {editorialStamp}
          </p>

          {post.currentRevision.subtitle ? (
            <p className="line-clamp-2 text-[0.94rem] leading-7 text-[color:var(--muted-ink)]">
              {post.currentRevision.subtitle}
            </p>
          ) : null}

          {post.currentRevision.excerpt ? (
            <p className="line-clamp-2 text-sm leading-7 text-[color:var(--muted-ink)]">
              {post.currentRevision.excerpt}
            </p>
          ) : null}
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-[color:var(--line)] pt-4 text-sm">
          <div className="min-w-0 space-y-3 text-[color:var(--muted-ink)]">
            <p className="truncate whitespace-nowrap text-[0.96rem] font-medium text-[color:var(--ink)]">
              {post.author.name}
            </p>
            <div className="flex flex-wrap gap-2">
              <MetricChip>{consumptionLabel}</MetricChip>
              <MetricChip>{viewLabel}</MetricChip>
            </div>
          </div>
          <Link
            className="inline-flex shrink-0 items-center gap-2 font-semibold text-[color:var(--accent-strong)]"
            href={`/post/${post.slug}`}
          >
            {actionLabel}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </Card>
  );
}

function MetricChip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-3 py-1 text-xs font-medium text-[color:var(--muted-ink)]">
      {children}
    </span>
  );
}
