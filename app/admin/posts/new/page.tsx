import Link from "next/link";
import { redirect } from "next/navigation";
import { FileImage, FileText, PlaySquare, Sparkles } from "lucide-react";

import { PostEditorForm } from "@/components/admin/post-editor-form";
import { Button } from "@/components/ui/button";
import {
  AdminActionList,
  AdminInlineNotice,
  AdminPageHeader,
  AdminPanel,
  PostTypeBadge,
} from "@/components/admin/admin-ui";
import { auth } from "@/lib/auth";
import { scopeAdminSnapshot } from "@/lib/admin";
import { createPostDraftAction } from "@/server/actions/admin-posts";
import { canActorCreateDrafts, getAdminActor } from "@/server/admin/access";
import { getAdminSnapshot } from "@/server/data/repository";

const initialContent = `
  <h2>Lead claim</h2>
  <p>State the argument clearly before opening the discussion.</p>
  <blockquote>Revision is how public trust is earned.</blockquote>
  <h3>Evidence</h3>
  <ul>
    <li>List the main observations.</li>
    <li>Add sources and quotations with context.</li>
  </ul>
  <pre><code class="language-text">Claim -&gt; Evidence -&gt; Counterpoint -&gt; Revision</code></pre>
`;

export default async function NewPostPage() {
  const actor = await getAdminActor();

  if (auth && actor && !canActorCreateDrafts(actor)) {
    redirect("/admin");
  }

  const snapshot = scopeAdminSnapshot(await getAdminSnapshot(), actor);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <>
            <Button asChild>
              <Link href="/admin/posts">Back to posts</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/review">Review queue</Link>
            </Button>
          </>
        }
        badges={
          <>
            <PostTypeBadge type="ARTICLE" />
            <PostTypeBadge type="VIDEO" />
            <PostTypeBadge type="DOCUMENT" />
          </>
        }
        description="Open a new post identity, capture the first revision snapshot, and keep metadata with the draft from the start instead of bolting it on later."
        eyebrow="New draft"
        title="Create a revision-backed draft"
      />

      {!actor ? (
        <AdminInlineNotice tone="warning">
          Preview mode can show the editor shape, but creating drafts requires an authenticated
          database-backed session.
        </AdminInlineNotice>
      ) : null}

      <PostEditorForm
        categories={snapshot.categories}
        primaryAction={createPostDraftAction}
        primaryLabel="Create draft"
        tags={snapshot.tags}
        values={{
          title: "",
          subtitle: "",
          excerpt: "",
          slug: "",
          type: "ARTICLE",
          locale: actor?.preferredLocale ?? snapshot.settings.defaultLocale,
          visibility: "PUBLIC",
          coverImageUrl: "",
          youtubeUrl: "",
          contentHtml: initialContent,
          contentText: "",
          categoryIds: [],
          tagIds: [],
        }}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <AdminPanel
          description="These format modes share one underlying post and revision model."
          eyebrow="Supported post types"
          title="What this editor now supports"
        >
          <div className="space-y-3">
            <FormatCard
              icon={FileText}
              text="Article: long-form editorial writing with inline images, quotes, lists, links, and code blocks."
              title="Article"
            />
            <FormatCard
              icon={PlaySquare}
              text="Video: a dedicated YouTube-led post or an essay containing one or more embedded YouTube blocks."
              title="Video"
            />
            <FormatCard
              icon={FileImage}
              text="Document: a PDF-first post with a web abstract, metadata, and downloadable attachment."
              title="Document"
            />
          </div>
        </AdminPanel>

        <AdminPanel
          description="The draft form is now live, so these are operational rules rather than placeholder notes."
          eyebrow="Draft checklist"
          title="What should happen before review"
        >
          <AdminActionList
            items={[
              "Choose the post type and confirm whether the body, YouTube media, or PDF attachment carries the main publication weight.",
              "Set locale, slug, taxonomy, and visibility before asking editors to review the argument.",
              "Saving creates a revision snapshot; it does not silently overwrite the old state.",
              "Once the post is published, follow-up changes should move through edit requests rather than direct author edits.",
            ]}
          />
          <div className="mt-4 rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 text-sm leading-7 text-[color:var(--muted-ink)]">
            <div className="flex items-center gap-3">
              <Sparkles className="size-4 text-[color:var(--accent-strong)]" />
              <p className="font-semibold text-[color:var(--ink)]">Workflow status</p>
            </div>
            <p className="mt-3">
              New drafts now create a real `Post` plus first `PostRevision`. Review, publish, and
              archive decisions happen after that initial identity exists.
            </p>
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}

function FormatCard({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof FileText;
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
