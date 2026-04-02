"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { ArrowRight, FileText, Play, Search, Tag, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  LocaleCode,
  PublicSearchResults,
  SearchPreviewRecord,
  SearchTagPreviewRecord,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const RECENT_SEARCHES_KEY = "awde-fagos-recent-searches";

type SearchOverlayProps = {
  initialQuery?: string;
  isOpen: boolean;
  locale: LocaleCode;
  onClose: () => void;
  popularPosts: SearchPreviewRecord[];
  popularTags: SearchTagPreviewRecord[];
};

const EMPTY_RESULTS: PublicSearchResults = {
  query: "",
  articles: [],
  videos: [],
  tags: [],
};

export function SearchOverlay({
  initialQuery = "",
  isOpen,
  locale,
  onClose,
  popularPosts,
  popularTags,
}: SearchOverlayProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<PublicSearchResults>(EMPTY_RESULTS);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const deferredQuery = useDeferredValue(query.trim());
  const searchLabel = locale === "am" ? "ፍለጋ ዐውደ ፋጎስ" : "Search Awde Fagos";

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(RECENT_SEARCHES_KEY);
      setRecentSearches(stored ? (JSON.parse(stored) as string[]) : []);
    } catch {
      setRecentSearches([]);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setQuery(initialQuery);

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [initialQuery, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (!deferredQuery) {
      setResults(EMPTY_RESULTS);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    setIsLoading(true);

    fetch(`/api/search?q=${encodeURIComponent(deferredQuery)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Search is unavailable right now.");
        }

        return (await response.json()) as PublicSearchResults;
      })
      .then((payload) => {
        setResults(payload);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setResults(EMPTY_RESULTS);
        console.error(error);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [deferredQuery, isOpen]);

  function storeRecentSearch(nextValue: string) {
    const normalized = nextValue.trim();

    if (!normalized) {
      return;
    }

    const nextRecentSearches = [
      normalized,
      ...recentSearches.filter((item) => item.toLowerCase() !== normalized.toLowerCase()),
    ].slice(0, 5);

    setRecentSearches(nextRecentSearches);

    try {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(nextRecentSearches));
    } catch {
      // Ignore localStorage errors in restricted browsers.
    }
  }

  function closeOverlay() {
    onClose();
  }

  function handleResultFollow() {
    if (query.trim()) {
      storeRecentSearch(query);
    }

    closeOverlay();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const leadPost = results.articles[0] ?? results.videos[0];

    if (leadPost) {
      storeRecentSearch(query);
      closeOverlay();
      router.push(`/post/${leadPost.slug}`);
      return;
    }

    const leadTag = results.tags[0];

    if (leadTag) {
      storeRecentSearch(query);
      closeOverlay();
      router.push(`/tag/${leadTag.slug}`);
    }
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/18 px-4 py-8 backdrop-blur-sm sm:px-6 sm:py-12"
      role="dialog"
      onClick={closeOverlay}
    >
      <div
        className="w-full max-w-[760px] rounded-[20px] border border-[color:var(--line)] bg-[color:var(--panel)] shadow-[0_30px_80px_rgba(17,17,17,0.12)] transition duration-200"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[color:var(--line)] px-5 py-4 sm:px-6">
          <div>
            <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
              Search
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-[1.55rem] text-[color:var(--ink)]">
              {searchLabel}
            </h2>
          </div>
          <Button
            aria-label="Close search"
            className="h-10 w-10 px-0"
            onClick={closeOverlay}
            type="button"
            variant="outline"
          >
            <X className="size-4" />
          </Button>
        </div>

        <form className="border-b border-[color:var(--line)] px-5 py-4 sm:px-6" onSubmit={handleSubmit}>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[color:var(--muted-ink)]" />
            <Input
              aria-label={searchLabel}
              className="h-14 rounded-[14px] border-transparent bg-[color:var(--paper)] pl-11 pr-24 text-[1rem]"
              onChange={(event) => setQuery(event.target.value)}
              placeholder={locale === "am" ? "ርዕስ፣ ቪዲዮ ወይም መለያ ፈልግ" : "Search titles, videos, and tags"}
              ref={inputRef}
              value={query}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 rounded-[10px] border border-[color:var(--line)] bg-[color:var(--panel)] px-2.5 py-1 text-[0.72rem] font-medium text-[color:var(--muted-ink)]">
              ESC
            </span>
          </div>
        </form>

        <div className="max-h-[70vh] overflow-y-auto px-5 py-5 sm:px-6">
          {!deferredQuery ? (
            <div className="grid gap-6 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
              <section className="space-y-3">
                <SectionLabel label={locale === "am" ? "ቅርብ ፍለጋዎች" : "Recent"} />
                {recentSearches.length ? (
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((item) => (
                      <button
                        className="rounded-[12px] border border-[color:var(--line)] bg-[color:var(--paper)] px-3 py-2 text-sm text-[color:var(--ink)] transition hover:-translate-y-[3px] hover:border-[color:var(--accent)]"
                        key={item}
                        onClick={() => setQuery(item)}
                        type="button"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                ) : (
                  <EmptyCopy text={locale === "am" ? "የቅርብ ፍለጋ ታሪክ አልተመዘገበም።" : "No recent searches yet."} />
                )}
              </section>

              <section className="space-y-3">
                <SectionLabel label={locale === "am" ? "ታዋቂ ርዕሶች" : "Popular posts"} />
                <div className="space-y-2">
                  {popularPosts.map((post) => (
                    <SearchResultLink
                      description={`${post.authorName} · ${post.publishedLabel}`}
                      href={`/post/${post.slug}`}
                      icon={post.type === "VIDEO" ? Play : FileText}
                      key={post.id}
                      onFollow={handleResultFollow}
                      title={post.title}
                    />
                  ))}
                </div>
              </section>

              <section className="space-y-3 md:col-span-2">
                <SectionLabel label={locale === "am" ? "ታዋቂ መለያዎች" : "Popular tags"} />
                <div className="flex flex-wrap gap-2">
                  {popularTags.map((tag) => (
                    <Link
                      className="inline-flex items-center gap-2 rounded-[12px] border border-[color:var(--line)] bg-[color:var(--paper)] px-3 py-2 text-sm text-[color:var(--ink)] transition hover:-translate-y-[3px] hover:border-[color:var(--accent)]"
                      href={`/tag/${tag.slug}`}
                      key={tag.id}
                      onClick={handleResultFollow}
                    >
                      <Tag className="size-3.5 text-[color:var(--accent)]" />
                      <span>{tag.name}</span>
                      <span className="text-[color:var(--muted-ink)]">{tag.count}</span>
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3 text-sm text-[color:var(--muted-ink)]">
                <p>
                  {isLoading
                    ? locale === "am"
                      ? "በመፈለግ ላይ..."
                      : "Searching..."
                    : locale === "am"
                      ? `ለ "${deferredQuery}" የተገኙ ውጤቶች`
                      : `Results for "${deferredQuery}"`}
                </p>
                {!isLoading ? (
                  <span>
                    {results.articles.length + results.videos.length + results.tags.length}
                  </span>
                ) : null}
              </div>

              <ResultSection
                emptyLabel={locale === "am" ? "ምንም ጽሑፍ አልተገኘም።" : "No article matches."}
                icon={FileText}
                items={results.articles}
                onFollow={handleResultFollow}
                title={locale === "am" ? "ጽሑፎች" : "Articles"}
              />
              <ResultSection
                emptyLabel={locale === "am" ? "ምንም ቪዲዮ አልተገኘም።" : "No video matches."}
                icon={Play}
                items={results.videos}
                onFollow={handleResultFollow}
                title={locale === "am" ? "ቪዲዮዎች" : "Videos"}
              />
              <TagSection
                emptyLabel={locale === "am" ? "ምንም መለያ አልተገኘም።" : "No tag matches."}
                onFollow={handleResultFollow}
                tags={results.tags}
                title={locale === "am" ? "መለያዎች" : "Tags"}
              />

              {!isLoading &&
              results.articles.length === 0 &&
              results.videos.length === 0 &&
              results.tags.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-5 text-sm text-[color:var(--muted-ink)]">
                  {locale === "am"
                    ? "ሰፊ ቃል ወይም ሌላ መለያ ሞክር።"
                    : "Try a broader term, a title fragment, or a tag name."}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultSection({
  title,
  icon,
  items,
  emptyLabel,
  onFollow,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: SearchPreviewRecord[];
  emptyLabel: string;
  onFollow: () => void;
}) {
  return (
    <section className="space-y-3">
      <SectionLabel label={title} />
      {items.length ? (
        <div className="space-y-2">
          {items.map((item) => (
            <SearchResultLink
              description={`${item.authorName} · ${item.publishedLabel} · ${item.consumptionLabel}`}
              href={`/post/${item.slug}`}
              icon={icon}
              key={item.id}
              onFollow={onFollow}
              title={item.title}
            >
              {item.categories.map((category) => (
                <Badge key={category.id} variant="tag">
                  {category.name}
                </Badge>
              ))}
            </SearchResultLink>
          ))}
        </div>
      ) : (
        <EmptyCopy text={emptyLabel} />
      )}
    </section>
  );
}

function TagSection({
  title,
  tags,
  emptyLabel,
  onFollow,
}: {
  title: string;
  tags: SearchTagPreviewRecord[];
  emptyLabel: string;
  onFollow: () => void;
}) {
  return (
    <section className="space-y-3">
      <SectionLabel label={title} />
      {tags.length ? (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Link
              className="inline-flex items-center gap-2 rounded-[12px] border border-[color:var(--line)] bg-[color:var(--paper)] px-3 py-2 text-sm text-[color:var(--ink)] transition hover:-translate-y-[3px] hover:border-[color:var(--accent)]"
              href={`/tag/${tag.slug}`}
              key={tag.id}
              onClick={onFollow}
            >
              <Tag className="size-3.5 text-[color:var(--accent)]" />
              <span>{tag.name}</span>
              <span className="text-[color:var(--muted-ink)]">{tag.count}</span>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyCopy text={emptyLabel} />
      )}
    </section>
  );
}

function SearchResultLink({
  href,
  icon: Icon,
  title,
  description,
  onFollow,
  children,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  onFollow: () => void;
  children?: React.ReactNode;
}) {
  return (
    <Link
      className={cn(
        "block rounded-[14px] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 transition",
        "hover:-translate-y-[3px] hover:border-[color:var(--accent)]",
      )}
      href={href}
      onClick={onFollow}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[color:var(--panel-strong)] text-[color:var(--accent)]">
          <Icon className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="line-clamp-2 font-medium text-[color:var(--ink)]">{title}</p>
            <ArrowRight className="mt-1 size-4 shrink-0 text-[color:var(--muted-ink)]" />
          </div>
          <p className="mt-1 text-sm text-[color:var(--muted-ink)]">{description}</p>
          {children ? <div className="mt-3 flex flex-wrap gap-2">{children}</div> : null}
        </div>
      </div>
    </Link>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
      {label}
    </p>
  );
}

function EmptyCopy({ text }: { text: string }) {
  return (
    <p className="rounded-[14px] border border-dashed border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-sm text-[color:var(--muted-ink)]">
      {text}
    </p>
  );
}
