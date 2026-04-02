import Link from "next/link";
import { notFound } from "next/navigation";
import { ClipboardCheck, MessageCircleWarning, Send } from "lucide-react";

import { ContentRenderer } from "@/components/posts/content-renderer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AdminActionList,
  AdminInlineNotice,
  AdminKeyValueGrid,
  AdminPageHeader,
  AdminPanel,
  AdminTimeline,
  PostStatusBadge,
  PostTypeBadge,
  ReviewDecisionBadge,
} from "@/components/admin/admin-ui";
import { formatAdminDate, scopeAdminSnapshot } from "@/lib/admin";
import { reviewPostRevisionAction } from "@/server/actions/admin-posts";
import { canActorReviewPosts, getAdminActor } from "@/server/admin/access";
import { getAdminSnapshot } from "@/server/data/repository";

type PageProps = {
  params: Promise<{
    postId: string;
  }>;
};

export default async function ReviewPostPage({ params }: PageProps) {
  const { postId } = await params;
  const actor = await getAdminActor();
  const snapshot = scopeAdminSnapshot(await getAdminSnapshot(), actor);
  const post = snapshot.posts.find((entry) => entry.id === postId);

  if (!post) {
    notFound();
  }

  const reviews = snapshot.revisionReviews.filter(
    (review) =>
      review.revisionId === post.currentRevision.id || review.revisionId === post.publishedRevision?.id,
  );
  const canReview = actor ? canActorReviewPosts(actor) : false;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <>
            <Button asChild>
              <Link href={`/admin/posts/${post.id}`}>Post detail</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/review">Back to queue</Link>
            </Button>
          </>
        }
        badges={
          <>
            <PostTypeBadge type={post.type} />
            <PostStatusBadge status={post.status} />
          </>
        }
        description="The focused review page keeps the current revision, author context, and previous decisions in one place so editors can make a clean approval or change-request decision."
        eyebrow="Revision review"
        title={`Review ${post.currentRevision.title}`}
      />

      {!canReview ? (
        <AdminInlineNotice tone="warning">
          This page is read-only for you. Authors can inspect feedback here, but only editors and admins can
          record formal review decisions.
        </AdminInlineNotice>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
        <AdminPanel
          description="Review the exact revision body that will move forward in workflow if approved."
          eyebrow="Current revision"
          title="Rendered draft"
        >
          <ContentRenderer html={post.currentRevision.contentHtml} />
        </AdminPanel>

        <div className="space-y-6">
          <AdminPanel
            description="These details keep the review tied to a concrete revision and author."
            eyebrow="Context"
            title="Revision summary"
          >
            <AdminKeyValueGrid
              columns={2}
              items={[
                {
                  label: "Author",
                  value: post.author.name,
                  hint: post.author.email,
                },
                {
                  label: "Revision",
                  value: `#${post.currentRevision.number} · ${post.currentRevision.kind}`,
                  hint: `Created ${formatAdminDate(post.currentRevision.createdAt)}`,
                },
                {
                  label: "Publish policy",
                  value: snapshot.settings.editorCanPublish ? "Editors may publish" : "Admins publish only",
                  hint: "Approval does not always imply final publish authority.",
                },
                {
                  label: "Current status",
                  value: post.status.replaceAll("_", " "),
                  hint: "Review decisions can advance, hold, or return this draft.",
                },
              ]}
            />
          </AdminPanel>

          {canReview ? (
            <AdminPanel
              description="This form records a real revision decision and can move the post to approved or changes-requested state."
              eyebrow="Decision"
              title="Record review outcome"
            >
              <form action={reviewPostRevisionAction} className="space-y-4">
                <input name="postId" type="hidden" value={post.id} />
                <input name="revisionId" type="hidden" value={post.currentRevision.id} />
                <label className="block">
                  <span className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                    Review notes
                  </span>
                  <Textarea
                    className="mt-2"
                    name="notes"
                    placeholder="Leave a precise note tied to this revision."
                    rows={6}
                  />
                </label>
                <div className="flex flex-wrap gap-3">
                  <Button name="decision" type="submit" value="APPROVED">
                    Approve revision
                  </Button>
                  <Button name="decision" type="submit" value="CHANGES_REQUESTED" variant="outline">
                    Request changes
                  </Button>
                  <Button name="decision" type="submit" value="COMMENTED" variant="ghost">
                    Leave note only
                  </Button>
                </div>
              </form>
            </AdminPanel>
          ) : null}

          <AdminPanel
            description="Review history should show both the human decision and the note behind it."
            eyebrow="History"
            title="Recorded revision decisions"
          >
            {reviews.length ? (
              <AdminTimeline
                items={reviews.map((review) => ({
                  id: review.id,
                  title: review.reviewer.name,
                  detail: review.notes ?? "No review note recorded.",
                  timestamp: formatAdminDate(review.createdAt),
                  badge: <ReviewDecisionBadge decision={review.decision} />,
                }))}
              />
            ) : (
              <p className="text-sm leading-7 text-[color:var(--muted-ink)]">
                No review decisions are attached to this post yet.
              </p>
            )}
          </AdminPanel>

          <AdminPanel
            description="These prompts keep review notes actionable rather than vague."
            eyebrow="Review standards"
            title="What good review should do"
          >
            <AdminActionList
              items={[
                "Approve only if the current revision is publication-ready as written, not if it is merely promising.",
                "Request changes when the argument, sourcing, clarity, or framing still needs another revision pass.",
                snapshot.settings.editorCanPublish
                  ? "If you approve, the publication step may happen immediately from the post detail page."
                  : "If you approve, an admin still retains the final publish or schedule action.",
                "Change requests should be specific enough that an author can respond with a better next revision instead of guessing.",
              ]}
            />
            <div className="mt-4 rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 text-sm leading-7 text-[color:var(--muted-ink)]">
              <div className="flex items-center gap-3">
                <ClipboardCheck className="size-4 text-[color:var(--accent-strong)]" />
                <p className="font-semibold text-[color:var(--ink)]">Revision rule</p>
              </div>
              <p className="mt-3">
                Approving this page acts on the current revision pointer, not on a vague post concept.
              </p>
            </div>
            <div className="mt-4 rounded-[1.5rem] border border-dashed border-[color:var(--line)] p-4 text-sm leading-7 text-[color:var(--muted-ink)]">
              <div className="flex items-center gap-3">
                <MessageCircleWarning className="size-4 text-[color:var(--accent-strong)]" />
                <p className="font-semibold text-[color:var(--ink)]">No live edits</p>
              </div>
              <p className="mt-3">
                The review decision changes workflow state, but it does not rewrite published content in place.
              </p>
            </div>
            {canReview ? (
              <div className="mt-4 rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 text-sm leading-7 text-[color:var(--muted-ink)]">
                <div className="flex items-center gap-3">
                  <Send className="size-4 text-[color:var(--accent-strong)]" />
                  <p className="font-semibold text-[color:var(--ink)]">Now live</p>
                </div>
                <p className="mt-3">
                  Review actions on this page now create `RevisionReview` records and can move the post into
                  approved or changes-requested state.
                </p>
              </div>
            ) : null}
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}
