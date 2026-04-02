import Link from "next/link";
import { MessageSquareMore, ShieldAlert, Trash2 } from "lucide-react";

import { moderateCommentAction } from "@/server/actions/admin";
import { getAdminActor } from "@/server/admin/access";
import {
  buildFilterHref,
  flattenComments,
  formatAdminDate,
  getCommentCount,
  getSingleSearchParam,
} from "@/lib/admin";
import { Button } from "@/components/ui/button";
import {
  AdminFilterBar,
  AdminInlineNotice,
  AdminPageHeader,
  AdminPanel,
  CommentStatusBadge,
  PostTypeBadge,
  RoleBadge,
} from "@/components/admin/admin-ui";
import { getAdminSnapshot } from "@/server/data/repository";

type PageProps = {
  searchParams?: Promise<{
    status?: string | string[];
    action?: string | string[];
  }>;
};

export default async function CommentsPage({ searchParams }: PageProps) {
  const snapshot = await getAdminSnapshot();
  const actor = await getAdminActor();
  const resolvedSearchParams = await searchParams;
  const currentStatus = getSingleSearchParam(resolvedSearchParams?.status);
  const action = getSingleSearchParam(resolvedSearchParams?.action);
  const comments = flattenComments(snapshot.comments).filter(
    (entry) => !currentStatus || entry.comment.status === currentStatus,
  );
  const totalComments = getCommentCount(snapshot.comments);
  const visibleCount = flattenComments(snapshot.comments).filter(
    (entry) => entry.comment.status === "VISIBLE",
  ).length;
  const hiddenCount = flattenComments(snapshot.comments).filter(
    (entry) => entry.comment.status === "HIDDEN",
  ).length;
  const deletedCount = flattenComments(snapshot.comments).filter(
    (entry) => entry.comment.status === "DELETED",
  ).length;
  const returnTo = currentStatus ? `/admin/comments?status=${currentStatus}` : "/admin/comments";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/settings">Comment policy settings</Link>
          </Button>
        }
        badges={
          actor?.role === "ADMIN" ? (
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-3 py-2 text-sm text-emerald-950">
              Live moderation enabled
            </span>
          ) : null
        }
        description="Comment moderation should stay attached to the post, the user context, and the moderation trail. This view is designed for visibility, not silent cleanup."
        eyebrow="Comments"
        title="Thread moderation, reply depth, and public discussion health"
      />

      {action === "saved" ? (
        <AdminInlineNotice tone="success">
          Comment status was updated and the affected post route was revalidated.
        </AdminInlineNotice>
      ) : null}

      {actor?.role !== "ADMIN" ? (
        <AdminInlineNotice tone="warning">
          This page is currently read-only for non-admin roles. Status changes are restricted to admin
          operators so moderation stays narrow and traceable.
        </AdminInlineNotice>
      ) : null}

      <AdminPanel
        description="Filter by moderation state to inspect visible discussion or concentrate on interventions."
        eyebrow="Filter"
        title="Moderation state"
      >
        <AdminFilterBar
          label="Status"
          options={[
            {
              href: buildFilterHref("/admin/comments", { status: currentStatus }, "status"),
              label: "All",
              active: !currentStatus,
              count: totalComments,
            },
            {
              href: buildFilterHref("/admin/comments", { status: currentStatus }, "status", "VISIBLE"),
              label: "Visible",
              active: currentStatus === "VISIBLE",
              count: visibleCount,
            },
            {
              href: buildFilterHref("/admin/comments", { status: currentStatus }, "status", "HIDDEN"),
              label: "Hidden",
              active: currentStatus === "HIDDEN",
              count: hiddenCount,
            },
            {
              href: buildFilterHref("/admin/comments", { status: currentStatus }, "status", "DELETED"),
              label: "Deleted",
              active: currentStatus === "DELETED",
              count: deletedCount,
            },
          ]}
        />
      </AdminPanel>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        <AdminPanel
          description="Rows expose enough context to moderate a thread without losing sight of the post it belongs to."
          eyebrow="Threads"
          title="Comment list"
        >
          <div className="space-y-4">
            {comments.map((entry) => {
              const post = snapshot.posts.find((item) => item.id === entry.comment.postId);

              return (
                <div
                  className="rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                  key={entry.comment.id}
                >
                  <div className="flex flex-wrap gap-2">
                    <CommentStatusBadge status={entry.comment.status} />
                    {post ? <PostTypeBadge type={post.type} /> : null}
                    {entry.comment.author ? <RoleBadge role={entry.comment.author.role} /> : null}
                  </div>
                  <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[color:var(--ink)]">
                        {entry.comment.author?.name ?? "Guest"}
                        {post ? ` on ${post.currentRevision.title}` : ""}
                      </p>
                      <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                        {entry.comment.body}
                      </p>
                    </div>
                    {post ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/posts/${post.id}`}>Post details</Link>
                      </Button>
                    ) : null}
                  </div>
                  <div className="mt-4 grid gap-3 border-t border-[color:var(--line)] pt-4 text-sm text-[color:var(--muted-ink)] sm:grid-cols-4">
                    <div>
                      <p className="text-[0.68rem] uppercase tracking-[0.18em]">Created</p>
                      <p className="mt-1 text-[color:var(--ink)]">{formatAdminDate(entry.comment.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-[0.68rem] uppercase tracking-[0.18em]">Depth</p>
                      <p className="mt-1 text-[color:var(--ink)]">{entry.depth}</p>
                    </div>
                    <div>
                      <p className="text-[0.68rem] uppercase tracking-[0.18em]">Replies</p>
                      <p className="mt-1 text-[color:var(--ink)]">{entry.replyCount}</p>
                    </div>
                    <div>
                      <p className="text-[0.68rem] uppercase tracking-[0.18em]">Reactions</p>
                      <p className="mt-1 text-[color:var(--ink)]">{entry.totalReactions}</p>
                    </div>
                  </div>
                  {actor?.role === "ADMIN" ? (
                    <form action={moderateCommentAction} className="mt-4 flex flex-wrap gap-2 border-t border-[color:var(--line)] pt-4">
                      <input name="commentId" type="hidden" value={entry.comment.id} />
                      <input name="returnTo" type="hidden" value={returnTo} />
                      <Button
                        name="status"
                        size="sm"
                        type="submit"
                        value="VISIBLE"
                        variant={entry.comment.status === "VISIBLE" ? "default" : "outline"}
                      >
                        Show
                      </Button>
                      <Button
                        name="status"
                        size="sm"
                        type="submit"
                        value="HIDDEN"
                        variant={entry.comment.status === "HIDDEN" ? "default" : "outline"}
                      >
                        Hide
                      </Button>
                      <Button
                        name="status"
                        size="sm"
                        type="submit"
                        value="DELETED"
                        variant={entry.comment.status === "DELETED" ? "default" : "outline"}
                      >
                        Soft delete
                      </Button>
                    </form>
                  ) : null}
                </div>
              );
            })}
          </div>
        </AdminPanel>

        <div className="space-y-6">
          <AdminPanel
            description="Moderation should stay explicit and reversible."
            eyebrow="Moderation posture"
            title="Comment handling rules"
          >
            <div className="space-y-3">
              <ModerationRule
                icon={MessageSquareMore}
                text="Guests can read, but only logged-in users should be able to write, reply, or react."
                title="Public read, authenticated interaction"
              />
              <ModerationRule
                icon={ShieldAlert}
                text="Hide or delete comments through status changes and keep the action traceable."
                title="Use status, not disappearance"
              />
              <ModerationRule
                icon={Trash2}
                text="Soft delete should remain available when a comment cannot stay public but should remain in records."
                title="Prefer soft deletion"
              />
            </div>
          </AdminPanel>

          <AdminPanel
            description="This gives moderators a quick health check of the discussion surface."
            eyebrow="Summary"
            title="Comment counts"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <SummaryCard label="Total" value={totalComments} />
              <SummaryCard label="Visible" value={visibleCount} />
              <SummaryCard label="Hidden" value={hiddenCount} />
              <SummaryCard label="Deleted" value={deletedCount} />
            </div>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

function ModerationRule({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof MessageSquareMore;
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

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
      <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
        {label}
      </p>
      <p className="mt-3 text-2xl font-semibold text-[color:var(--ink)]">{value}</p>
    </div>
  );
}
