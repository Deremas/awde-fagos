import Link from "next/link";
import { Clock3, Eye, FolderTree, History, Plus, Tags } from "lucide-react";

import {
  buildFilterHref,
  formatAdminDate,
  formatCompactMetric,
  getPostCountsByStatus,
  getPostCountsByType,
  getSingleSearchParam,
  scopeAdminSnapshot,
} from "@/lib/admin";
import { Button } from "@/components/ui/button";
import {
  AdminEmptyState,
  AdminFilterBar,
  AdminPageHeader,
  AdminPanel,
  LocaleBadge,
  PostStatusBadge,
  PostTypeBadge,
  VisibilityBadge,
} from "@/components/admin/admin-ui";
import { getAdminActor } from "@/server/admin/access";
import { getAdminSnapshot } from "@/server/data/repository";

type PageProps = {
  searchParams?: Promise<{
    status?: string | string[];
    type?: string | string[];
    locale?: string | string[];
    visibility?: string | string[];
  }>;
};

const statusOrder = {
  IN_REVIEW: 0,
  CHANGES_REQUESTED: 1,
  APPROVED: 2,
  SCHEDULED: 3,
  DRAFT: 4,
  PUBLISHED: 5,
  ARCHIVED: 6,
} as const;

export default async function AdminPostsPage({ searchParams }: PageProps) {
  const actor = await getAdminActor();
  const snapshot = scopeAdminSnapshot(await getAdminSnapshot(), actor);
  const rawSearchParams = (await searchParams) ?? {};
  const current = {
    status: getSingleSearchParam(rawSearchParams.status),
    type: getSingleSearchParam(rawSearchParams.type),
    locale: getSingleSearchParam(rawSearchParams.locale),
    visibility: getSingleSearchParam(rawSearchParams.visibility),
  };

  const filteredPosts = [...snapshot.posts]
    .filter((post) => !current.status || post.status === current.status)
    .filter((post) => !current.type || post.type === current.type)
    .filter((post) => !current.locale || post.locale === current.locale)
    .filter((post) => !current.visibility || post.visibility === current.visibility)
    .sort(
      (left, right) =>
        statusOrder[left.status] - statusOrder[right.status] ||
        right.currentRevision.createdAt.getTime() - left.currentRevision.createdAt.getTime(),
    );

  const countsByStatus = getPostCountsByStatus(snapshot);
  const countsByType = getPostCountsByType(snapshot);
  const localeCounts = {
    am: snapshot.posts.filter((post) => post.locale === "am").length,
    en: snapshot.posts.filter((post) => post.locale === "en").length,
  };
  const visibilityCounts = {
    PUBLIC: snapshot.posts.filter((post) => post.visibility === "PUBLIC").length,
    MEMBERS_ONLY: snapshot.posts.filter((post) => post.visibility === "MEMBERS_ONLY").length,
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <>
            <Button asChild>
              <Link href="/admin/posts/new">New draft</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/review">Open review queue</Link>
            </Button>
          </>
        }
        badges={
          <>
            <span className="inline-flex items-center rounded-full border border-[color:var(--line)] bg-[color:var(--paper)] px-3 py-2 text-sm text-[color:var(--muted-ink)]">
              {formatCompactMetric(filteredPosts.length)} shown
            </span>
            <span className="inline-flex items-center rounded-full border border-[color:var(--line)] bg-[color:var(--paper)] px-3 py-2 text-sm text-[color:var(--muted-ink)]">
              {formatCompactMetric(countsByStatus.published)} published
            </span>
          </>
        }
        description="Manage the entire editorial inventory here: drafts, pieces in review, approved items waiting for publish, scheduled releases, live posts, and archives."
        eyebrow="Posts"
        title="Editorial inventory with status, format, locale, and visibility lanes"
      />

      <AdminPanel
        description="These server-side filters make it easier to inspect one editorial lane at a time without losing the shared inventory view."
        eyebrow="Filter surface"
        title="Inventory filters"
      >
        <div className="grid gap-4 xl:grid-cols-2">
          <AdminFilterBar
            label="Status"
            options={[
              {
                href: buildFilterHref("/admin/posts", current, "status"),
                label: "All",
                active: !current.status,
                count: countsByStatus.total,
              },
              {
                href: buildFilterHref("/admin/posts", current, "status", "DRAFT"),
                label: "Draft",
                active: current.status === "DRAFT",
                count: countsByStatus.draft,
              },
              {
                href: buildFilterHref("/admin/posts", current, "status", "IN_REVIEW"),
                label: "In Review",
                active: current.status === "IN_REVIEW",
                count: countsByStatus.inReview,
              },
              {
                href: buildFilterHref("/admin/posts", current, "status", "CHANGES_REQUESTED"),
                label: "Changes",
                active: current.status === "CHANGES_REQUESTED",
                count: countsByStatus.changesRequested,
              },
              {
                href: buildFilterHref("/admin/posts", current, "status", "APPROVED"),
                label: "Approved",
                active: current.status === "APPROVED",
                count: countsByStatus.approved,
              },
              {
                href: buildFilterHref("/admin/posts", current, "status", "SCHEDULED"),
                label: "Scheduled",
                active: current.status === "SCHEDULED",
                count: countsByStatus.scheduled,
              },
              {
                href: buildFilterHref("/admin/posts", current, "status", "PUBLISHED"),
                label: "Published",
                active: current.status === "PUBLISHED",
                count: countsByStatus.published,
              },
              {
                href: buildFilterHref("/admin/posts", current, "status", "ARCHIVED"),
                label: "Archived",
                active: current.status === "ARCHIVED",
                count: countsByStatus.archived,
              },
            ]}
          />
          <AdminFilterBar
            label="Type"
            options={[
              {
                href: buildFilterHref("/admin/posts", current, "type"),
                label: "All",
                active: !current.type,
                count: snapshot.posts.length,
              },
              {
                href: buildFilterHref("/admin/posts", current, "type", "ARTICLE"),
                label: "Articles",
                active: current.type === "ARTICLE",
                count: countsByType.articles,
              },
              {
                href: buildFilterHref("/admin/posts", current, "type", "VIDEO"),
                label: "Videos",
                active: current.type === "VIDEO",
                count: countsByType.videos,
              },
              {
                href: buildFilterHref("/admin/posts", current, "type", "DOCUMENT"),
                label: "Documents",
                active: current.type === "DOCUMENT",
                count: countsByType.documents,
              },
            ]}
          />
          <AdminFilterBar
            label="Locale"
            options={[
              {
                href: buildFilterHref("/admin/posts", current, "locale"),
                label: "All",
                active: !current.locale,
                count: snapshot.posts.length,
              },
              {
                href: buildFilterHref("/admin/posts", current, "locale", "am"),
                label: "AM",
                active: current.locale === "am",
                count: localeCounts.am,
              },
              {
                href: buildFilterHref("/admin/posts", current, "locale", "en"),
                label: "EN",
                active: current.locale === "en",
                count: localeCounts.en,
              },
            ]}
          />
          <AdminFilterBar
            label="Visibility"
            options={[
              {
                href: buildFilterHref("/admin/posts", current, "visibility"),
                label: "All",
                active: !current.visibility,
                count: snapshot.posts.length,
              },
              {
                href: buildFilterHref("/admin/posts", current, "visibility", "PUBLIC"),
                label: "Public",
                active: current.visibility === "PUBLIC",
                count: visibilityCounts.PUBLIC,
              },
              {
                href: buildFilterHref("/admin/posts", current, "visibility", "MEMBERS_ONLY"),
                label: "Members Only",
                active: current.visibility === "MEMBERS_ONLY",
                count: visibilityCounts.MEMBERS_ONLY,
              },
            ]}
          />
        </div>
      </AdminPanel>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <AdminPanel
          action={
            <Button asChild size="sm" variant="ghost">
              <Link href="/admin/posts/new">Create another draft</Link>
            </Button>
          }
          description="Every row shows enough operational detail to decide whether the next move is edit, review, publish, schedule, archive, or inspect history."
          eyebrow="Inventory"
          title="Post list"
        >
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <div
                className="rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                key={post.id}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap gap-2">
                      <PostStatusBadge status={post.status} />
                      <PostTypeBadge type={post.type} />
                      <LocaleBadge locale={post.locale} />
                      <VisibilityBadge visibility={post.visibility} />
                    </div>
                    <p className="mt-3 font-semibold text-[color:var(--ink)]">
                      {post.currentRevision.title}
                    </p>
                    <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                      {post.currentRevision.subtitle ?? post.currentRevision.excerpt ?? "No subtitle or excerpt captured for this revision yet."}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[color:var(--muted-ink)]">
                      <span className="font-medium text-[color:var(--ink)]">{post.author.name}</span>
                      <span>Revision {post.currentRevision.number}</span>
                      <span>{post.readingTime} min read</span>
                      <span>{post.viewCount} views</span>
                    </div>
                    <div className="mt-4 grid gap-3 text-sm text-[color:var(--muted-ink)] sm:grid-cols-2">
                      <div className="rounded-[1.25rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-3 py-2">
                        <p className="text-[0.68rem] uppercase tracking-[0.18em]">Categories</p>
                        <p className="mt-2 leading-6 text-[color:var(--ink)]">
                          {post.categories.map((category) => category.name).join(", ") || "No categories yet"}
                        </p>
                      </div>
                      <div className="rounded-[1.25rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-3 py-2">
                        <p className="text-[0.68rem] uppercase tracking-[0.18em]">Tags</p>
                        <p className="mt-2 leading-6 text-[color:var(--ink)]">
                          {post.tags.map((tag) => tag.name).join(", ") || "No tags yet"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2 lg:max-w-[15rem] lg:justify-end">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/admin/posts/${post.id}`}>Details</Link>
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/admin/posts/${post.id}/edit`}>Edit</Link>
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/admin/review/${post.id}`}>Review</Link>
                    </Button>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 border-t border-[color:var(--line)] pt-4 sm:grid-cols-3">
                  <div className="flex items-start gap-2 text-sm text-[color:var(--muted-ink)]">
                    <Clock3 className="mt-1 size-4 shrink-0 text-[color:var(--accent-strong)]" />
                    <div>
                      <p className="font-medium text-[color:var(--ink)]">Current revision</p>
                      <p className="mt-1">{formatAdminDate(post.currentRevision.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-[color:var(--muted-ink)]">
                    <Eye className="mt-1 size-4 shrink-0 text-[color:var(--accent-strong)]" />
                    <div>
                      <p className="font-medium text-[color:var(--ink)]">Public lifecycle</p>
                      <p className="mt-1">
                        {post.publishedAt
                          ? `Published ${formatAdminDate(post.publishedAt)}`
                          : post.publishAt
                            ? `Scheduled ${formatAdminDate(post.publishAt)}`
                            : "Not public yet"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-[color:var(--muted-ink)]">
                    <History className="mt-1 size-4 shrink-0 text-[color:var(--accent-strong)]" />
                    <div>
                      <p className="font-medium text-[color:var(--ink)]">Slug</p>
                      <p className="mt-1">{post.slug}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {!filteredPosts.length ? (
              <AdminEmptyState
                action={
                  <Button asChild>
                    <Link href="/admin/posts">Clear filters</Link>
                  </Button>
                }
                description="No posts match the current filter combination. Clear one or more filters to return to the full editorial inventory."
                title="No posts match this lane"
              />
            ) : null}
          </div>
        </AdminPanel>

        <div className="space-y-6">
          <AdminPanel
            description="Use these at-a-glance counters to decide where the editorial system is backing up."
            eyebrow="Status lanes"
            title="Inventory by workflow stage"
          >
            <div className="grid gap-3">
              {[
                ["Draft", countsByStatus.draft],
                ["In Review", countsByStatus.inReview],
                ["Changes Requested", countsByStatus.changesRequested],
                ["Approved", countsByStatus.approved],
                ["Scheduled", countsByStatus.scheduled],
                ["Published", countsByStatus.published],
                ["Archived", countsByStatus.archived],
              ].map(([label, count]) => (
                <div
                  className="flex items-center justify-between rounded-[1.35rem] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3"
                  key={label}
                >
                  <p className="text-sm font-medium text-[color:var(--ink)]">{label}</p>
                  <span className="rounded-full bg-[color:var(--panel)] px-3 py-1 text-sm font-semibold text-[color:var(--ink)]">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </AdminPanel>

          <AdminPanel
            description="Taxonomy should stay attached to publication management, not treated as a separate afterthought."
            eyebrow="Coverage"
            title="Taxonomy and discovery signals"
          >
            <div className="space-y-3">
              <div className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
                <div className="flex items-center gap-3">
                  <FolderTree className="size-4 text-[color:var(--accent-strong)]" />
                  <p className="font-semibold text-[color:var(--ink)]">
                    {snapshot.categories.length} categories
                  </p>
                </div>
                <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                  Categories remain admin-managed and can be many-to-many with posts and videos.
                </p>
              </div>
              <div className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
                <div className="flex items-center gap-3">
                  <Tags className="size-4 text-[color:var(--accent-strong)]" />
                  <p className="font-semibold text-[color:var(--ink)]">{snapshot.tags.length} tags</p>
                </div>
                <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                  Tags support search, discovery, and editorial grouping across categories.
                </p>
              </div>
            </div>
          </AdminPanel>

          <AdminPanel
            description="The goal is to keep status decisions explicit and revision-safe."
            eyebrow="Quick guidance"
            title="How this page should be used"
          >
            <ul className="space-y-3 text-sm leading-7 text-[color:var(--muted-ink)]">
              <li>Open post details to inspect revision context, reactions, attachments, and current lifecycle state.</li>
              <li>Open edit view when the post is still in a draftable state or when you want to preview revision editing scaffolds.</li>
              <li>Open review view when a piece is in editorial review, has requested changes, or needs approval context.</li>
              <li>Archive rather than delete when a public piece needs to leave circulation but its history should remain intact.</li>
            </ul>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}
