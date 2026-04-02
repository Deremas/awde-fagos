import Link from "next/link";
import { ClipboardCheck, MessageCircleWarning, SendToBack } from "lucide-react";

import {
  buildFilterHref,
  formatAdminDate,
  getReviewQueuePosts,
  getSingleSearchParam,
  scopeAdminSnapshot,
} from "@/lib/admin";
import { Button } from "@/components/ui/button";
import {
  AdminFilterBar,
  AdminPageHeader,
  AdminPanel,
  AdminTimeline,
  PostStatusBadge,
  PostTypeBadge,
  ReviewDecisionBadge,
} from "@/components/admin/admin-ui";
import { getAdminActor } from "@/server/admin/access";
import { getAdminSnapshot } from "@/server/data/repository";

type PageProps = {
  searchParams?: Promise<{
    status?: string | string[];
  }>;
};

export default async function ReviewQueuePage({ searchParams }: PageProps) {
  const actor = await getAdminActor();
  const snapshot = scopeAdminSnapshot(await getAdminSnapshot(), actor);
  const currentStatus = getSingleSearchParam((await searchParams)?.status);
  const queuePosts = getReviewQueuePosts(snapshot).filter(
    (post) => !currentStatus || post.status === currentStatus,
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <>
            <Button asChild>
              <Link href="/admin/posts">Open posts inventory</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/posts/new">Start new draft</Link>
            </Button>
          </>
        }
        badges={
          <>
            <span className="inline-flex items-center rounded-full border border-[color:var(--line)] bg-[color:var(--paper)] px-3 py-2 text-sm text-[color:var(--muted-ink)]">
              {queuePosts.length} items in this filtered queue
            </span>
          </>
        }
        description="The review area is where revision-based publishing becomes enforceable: authors submit, editors leave notes, changes are requested when necessary, and only approved revisions move toward publish or schedule."
        eyebrow="Review queue"
        title="Editorial review, revision notes, and approval decisions"
      />

      <AdminPanel
        description="Switch between the active stages of editorial handling without leaving the queue."
        eyebrow="Filter"
        title="Review lanes"
      >
        <AdminFilterBar
          label="Status"
          options={[
            {
              href: buildFilterHref("/admin/review", { status: currentStatus }, "status"),
              label: "All",
              active: !currentStatus,
              count: getReviewQueuePosts(snapshot).length,
            },
            {
              href: buildFilterHref("/admin/review", { status: currentStatus }, "status", "IN_REVIEW"),
              label: "In Review",
              active: currentStatus === "IN_REVIEW",
              count: snapshot.posts.filter((post) => post.status === "IN_REVIEW").length,
            },
            {
              href: buildFilterHref(
                "/admin/review",
                { status: currentStatus },
                "status",
                "CHANGES_REQUESTED",
              ),
              label: "Changes Requested",
              active: currentStatus === "CHANGES_REQUESTED",
              count: snapshot.posts.filter((post) => post.status === "CHANGES_REQUESTED").length,
            },
            {
              href: buildFilterHref("/admin/review", { status: currentStatus }, "status", "APPROVED"),
              label: "Approved",
              active: currentStatus === "APPROVED",
              count: snapshot.posts.filter((post) => post.status === "APPROVED").length,
            },
          ]}
        />
      </AdminPanel>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
        <AdminPanel
          description="Each item links to a focused review page with revision context, current notes, and publish-path guidance."
          eyebrow="Active queue"
          title="Posts waiting on editorial handling"
        >
          <div className="space-y-4">
            {queuePosts.map((post) => (
              <Link
                className="block rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 transition hover:border-[color:var(--accent)]"
                href={`/admin/review/${post.id}`}
                key={post.id}
              >
                <div className="flex flex-wrap gap-2">
                  <PostStatusBadge status={post.status} />
                  <PostTypeBadge type={post.type} />
                </div>
                <p className="mt-3 font-semibold text-[color:var(--ink)]">{post.currentRevision.title}</p>
                <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                  {post.currentRevision.excerpt ?? post.currentRevision.subtitle ?? "No editorial summary yet."}
                </p>
                <div className="mt-4 grid gap-3 text-sm text-[color:var(--muted-ink)] sm:grid-cols-3">
                  <div>
                    <p className="text-[0.68rem] uppercase tracking-[0.18em]">Author</p>
                    <p className="mt-1 text-[color:var(--ink)]">{post.author.name}</p>
                  </div>
                  <div>
                    <p className="text-[0.68rem] uppercase tracking-[0.18em]">Revision</p>
                    <p className="mt-1 text-[color:var(--ink)]">
                      #{post.currentRevision.number} · {post.currentRevision.kind}
                    </p>
                  </div>
                  <div>
                    <p className="text-[0.68rem] uppercase tracking-[0.18em]">Updated</p>
                    <p className="mt-1 text-[color:var(--ink)]">
                      {formatAdminDate(post.currentRevision.createdAt)}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
            {!queuePosts.length ? (
              <div className="rounded-[1.6rem] border border-dashed border-[color:var(--line)] bg-[color:var(--paper)] px-5 py-8 text-center text-sm leading-7 text-[color:var(--muted-ink)]">
                No posts match this review lane right now.
              </div>
            ) : null}
          </div>
        </AdminPanel>

        <div className="space-y-6">
          <AdminPanel
            description="Reviews should attach to a specific revision and make the decision trail visible."
            eyebrow="Revision notes"
            title="Recent review decisions"
          >
            <AdminTimeline
              items={snapshot.revisionReviews.map((review) => ({
                id: review.id,
                title: review.reviewer.name,
                detail: review.notes ?? "No written note was attached to this review decision.",
                timestamp: review.createdAt,
                badge: <ReviewDecisionBadge decision={review.decision} />,
              }))}
            />
          </AdminPanel>

          <AdminPanel
            description="Review UI should reduce ambiguity about what each stage means."
            eyebrow="Editorial rules"
            title="What reviewers should keep explicit"
          >
            <div className="space-y-3">
              <GuideCard
                icon={ClipboardCheck}
                text="Approve only the revision in front of you, not the abstract idea of the post."
                title="Revision-specific decisions"
              />
              <GuideCard
                icon={MessageCircleWarning}
                text="If a published post needs change, route it through an edit request instead of a hidden live edit."
                title="No silent replacement"
              />
              <GuideCard
                icon={SendToBack}
                text="Requested changes should give the author a clear path to the next refinement revision."
                title="Actionable feedback"
              />
            </div>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

function GuideCard({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof ClipboardCheck;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-[color:var(--panel)] p-2 text-[color:var(--accent-strong)]">
          <Icon className="size-4" />
        </div>
        <p className="font-semibold text-[color:var(--ink)]">{title}</p>
      </div>
      <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">{text}</p>
    </div>
  );
}
