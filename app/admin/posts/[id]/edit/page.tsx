import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PencilLine, ShieldAlert, Sparkles } from "lucide-react";

import { PostEditorForm } from "@/components/admin/post-editor-form";
import { Button } from "@/components/ui/button";
import {
  AdminActionList,
  AdminInlineNotice,
  AdminKeyValueGrid,
  AdminPageHeader,
  AdminPanel,
  LocaleBadge,
  PostStatusBadge,
  PostTypeBadge,
  VisibilityBadge,
} from "@/components/admin/admin-ui";
import { auth } from "@/lib/auth";
import { formatAdminDate, scopeAdminSnapshot } from "@/lib/admin";
import {
  saveAndSubmitPostForReviewAction,
  savePostDraftAction,
} from "@/server/actions/admin-posts";
import { canActorEditPost, getAdminActor } from "@/server/admin/access";
import { getAdminSnapshot } from "@/server/data/repository";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditPostPage({ params }: PageProps) {
  const { id } = await params;
  const actor = await getAdminActor();
  const snapshot = scopeAdminSnapshot(await getAdminSnapshot(), actor);
  const post = snapshot.posts.find((entry) => entry.id === id);

  if (!post) {
    notFound();
  }

  const canEdit = actor ? canActorEditPost(actor, post.author.id) : false;
  const editableStatus = post.status === "DRAFT" || post.status === "CHANGES_REQUESTED";

  if (auth && actor && !canEdit) {
    redirect("/admin/posts");
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <>
            <Button asChild>
              <Link href={`/admin/posts/${post.id}`}>Post detail</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/review">Review queue</Link>
            </Button>
          </>
        }
        badges={
          <>
            <PostTypeBadge type={post.type} />
            <PostStatusBadge status={post.status} />
            <LocaleBadge locale={post.locale} />
            <VisibilityBadge visibility={post.visibility} />
          </>
        }
        description="Saving this form creates a new revision snapshot and moves the current draft pointer. It does not overwrite the historical revision record."
        eyebrow="Draft editor"
        title={`Edit ${post.currentRevision.title}`}
      />

      {!actor ? (
        <AdminInlineNotice tone="warning">
          Preview mode can inspect the draft shape, but saving revisions requires an authenticated
          database-backed session.
        </AdminInlineNotice>
      ) : null}

      {!editableStatus ? (
        <AdminInlineNotice tone="warning">
          This post is currently {post.status.toLowerCase().replaceAll("_", " ")}. Direct draft edits
          are only enabled for drafts and change-request revisions.
        </AdminInlineNotice>
      ) : null}

      {editableStatus ? (
        <PostEditorForm
          categories={snapshot.categories}
          postId={post.id}
          primaryAction={savePostDraftAction}
          primaryLabel="Save revision"
          secondaryAction={saveAndSubmitPostForReviewAction}
          secondaryLabel="Save and submit for review"
          tags={snapshot.tags}
          values={{
            title: post.currentRevision.title,
            subtitle: post.currentRevision.subtitle,
            excerpt: post.currentRevision.excerpt,
            slug: post.slug,
            type: post.type,
            locale: post.locale,
            visibility: post.visibility,
            coverImageUrl: post.currentRevision.coverImageUrl,
            youtubeUrl: post.currentRevision.youtubeUrl,
            contentHtml: post.currentRevision.contentHtml,
            contentText: post.currentRevision.contentText,
            categoryIds: post.categories.map((category) => category.id),
            tagIds: post.tags.map((tag) => tag.id),
          }}
        />
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <AdminPanel
          description="Keep revision context visible while editing so the draft remains anchored to a specific workflow state."
          eyebrow="Revision context"
          title="Current draft metadata"
        >
          <AdminKeyValueGrid
            columns={2}
            items={[
              {
                label: "Revision",
                value: `#${post.currentRevision.number} · ${post.currentRevision.kind}`,
                hint: `Created ${formatAdminDate(post.currentRevision.createdAt)}`,
              },
              {
                label: "Author",
                value: post.author.name,
                hint: post.author.email,
              },
              {
                label: "Readiness",
                value: editableStatus ? "Editable draft state" : "Locked workflow state",
                hint: editableStatus
                  ? "You can save another revision snapshot from this screen."
                  : "Use review or lifecycle actions instead of draft editing.",
              },
              {
                label: "Published-content protection",
                value: post.publishedRevision ? "Live revision exists" : "No live revision yet",
                hint: "Published revisions are never edited in place from this form.",
              },
            ]}
          />
        </AdminPanel>

        <AdminPanel
          description="These rules prevent the editor from bypassing the publication trail."
          eyebrow="Workflow rules"
          title="What happens after editing"
        >
          <AdminActionList
            items={[
              "Saving creates a fresh revision snapshot and keeps the previous one in history.",
              "Submitting sends the current revision into editor review with no live publish side effects.",
              "If editors request changes, refine the draft here and resubmit another revision.",
              "If the post has already been published, future substantive changes should move through edit requests instead.",
            ]}
          />
          <div className="mt-4 rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 text-sm leading-7 text-[color:var(--muted-ink)]">
            <div className="flex items-center gap-3">
              <PencilLine className="size-4 text-[color:var(--accent-strong)]" />
              <p className="font-semibold text-[color:var(--ink)]">Revision-first editing</p>
            </div>
            <p className="mt-3">
              This screen now writes new draft snapshots. It no longer acts like a static editor mockup.
            </p>
          </div>
          {!editableStatus ? (
            <div className="mt-4 rounded-[1.5rem] border border-dashed border-[color:var(--line)] p-4 text-sm leading-7 text-[color:var(--muted-ink)]">
              <div className="flex items-center gap-3">
                <ShieldAlert className="size-4 text-[color:var(--accent-strong)]" />
                <p className="font-semibold text-[color:var(--ink)]">Draft lock</p>
              </div>
              <p className="mt-3">
                Once a draft is in review or beyond, this editor stops being the place for silent edits.
              </p>
            </div>
          ) : null}
          <div className="mt-4 rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 text-sm leading-7 text-[color:var(--muted-ink)]">
            <div className="flex items-center gap-3">
              <Sparkles className="size-4 text-[color:var(--accent-strong)]" />
              <p className="font-semibold text-[color:var(--ink)]">Current direction</p>
            </div>
            <p className="mt-3">
              Editing is live for drafts and change requests. Review decisions, publish actions, and archive
              changes happen on their dedicated workflow screens.
            </p>
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}
