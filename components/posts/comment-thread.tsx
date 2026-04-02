"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MessageCircleMore, PenSquare } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { formatEditorialDate } from "@/lib/ethiopian-calendar";
import {
  buildAuthHref,
  clearPendingPostIntent,
  readPendingPostIntent,
  stripHash,
} from "@/lib/post-auth-intent";
import type { CommentRecord, LocaleCode } from "@/lib/types";

export function CommentThread({
  comments,
  locale,
  canComment,
  commentsEnabled,
  discussionPath,
  postId,
  postPath,
  showRoleBadges,
}: {
  comments: CommentRecord[];
  locale: LocaleCode;
  canComment: boolean;
  commentsEnabled: boolean;
  discussionPath: string;
  postId: string;
  postPath: string;
  showRoleBadges: boolean;
}) {
  const [draft, setDraft] = useState("");
  const [items, setItems] = useState(comments);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setItems(comments);
  }, [comments]);

  async function handleSubmitComment() {
    const body = draft.trim();

    if (!body) {
      return;
    }

    setIsSubmitting(true);
    setNotice(null);

    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          body,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Unable to post your comment right now.");
      }

      const payload = (await response.json()) as {
        comment: CommentRecord;
      };

      setItems((previous) => [payload.comment, ...previous]);
      setDraft("");
      setNotice("Your comment has been published.");
    } catch (submissionError) {
      setNotice(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to post your comment right now.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <CommentComposer
        canComment={canComment}
        commentsEnabled={commentsEnabled}
        discussionPath={discussionPath}
        draft={draft}
        isSubmitting={isSubmitting}
        notice={notice}
        onChangeDraft={setDraft}
        onSubmit={handleSubmitComment}
        postPath={postPath}
      />

      {items.length ? (
        <CommentList comments={items} locale={locale} showRoleBadges={showRoleBadges} />
      ) : (
        <Card className="p-6 text-sm text-[color:var(--muted-ink)]">
          No public comments yet.
        </Card>
      )}
    </div>
  );
}

function CommentComposer({
  canComment,
  commentsEnabled,
  discussionPath,
  draft,
  isSubmitting,
  notice,
  onChangeDraft,
  onSubmit,
  postPath,
}: {
  canComment: boolean;
  commentsEnabled: boolean;
  discussionPath: string;
  draft: string;
  isSubmitting: boolean;
  notice: string | null;
  onChangeDraft: (nextValue: string) => void;
  onSubmit: () => Promise<void>;
  postPath: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const loginHref = buildAuthHref("/login", {
    intent: "comment",
    next: discussionPath,
  });
  const signupHref = buildAuthHref("/signup", {
    intent: "comment",
    next: discussionPath,
  });

  useEffect(() => {
    if (!canComment) {
      return;
    }

    const pendingIntent = readPendingPostIntent();

    if (!pendingIntent || pendingIntent.intent !== "comment" || stripHash(pendingIntent.next) !== postPath) {
      return;
    }

    textareaRef.current?.focus();
    clearPendingPostIntent();
  }, [canComment, postPath]);

  if (!commentsEnabled) {
    return (
      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2 text-[color:var(--ink)]">
          <PenSquare className="size-4" />
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Write a comment
          </p>
        </div>
        <p className="mt-4 text-sm leading-7 text-[color:var(--muted-ink)]">
          Comments are currently closed for this publication.
        </p>
      </Card>
    );
  }

  if (!canComment) {
    return (
      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2 text-[color:var(--ink)]">
          <PenSquare className="size-4" />
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Write a comment
          </p>
        </div>
        <div className="mt-4 space-y-4">
          <Link
            className="block rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 py-4 text-sm text-[color:var(--muted-ink)] transition hover:border-[color:var(--accent)]"
            href={signupHref}
          >
            Share your response, ask a question, or reply to the discussion. You need
            an account before you can post a comment.
          </Link>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href={signupHref}>Sign up to comment</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={loginHref}>Login</Link>
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2 text-[color:var(--ink)]">
        <PenSquare className="size-4" />
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Write a comment
        </p>
      </div>

      <div className="mt-4 space-y-4">
        <Textarea
          onChange={(event) => onChangeDraft(event.target.value)}
          placeholder="Write your response here..."
          ref={textareaRef}
          value={draft}
        />
        {notice ? (
          <p className="rounded-[1.25rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 py-3 text-sm leading-6 text-[color:var(--muted-ink)]">
            {notice}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[color:var(--muted-ink)]">
            Published comments are written to the database and appear in this thread.
          </p>
          <Button
            disabled={!draft.trim() || isSubmitting}
            onClick={() => void onSubmit()}
            type="button"
          >
            {isSubmitting ? "Posting..." : "Post comment"}
          </Button>
        </div>
      </div>
    </Card>
  );
}

function CommentList({
  comments,
  locale,
  showRoleBadges,
}: {
  comments: CommentRecord[];
  locale: LocaleCode;
  showRoleBadges: boolean;
}) {
  return (
    <div className="space-y-4">
      {comments.map((comment) => {
        const date = formatEditorialDate(comment.createdAt, locale);

        return (
          <Card className="space-y-4 p-5" key={comment.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-[color:var(--ink)]">
                    {comment.author?.name ?? "Guest"}
                  </p>
                  {showRoleBadges && comment.author?.showRoleBadge && comment.author.role !== "USER" ? (
                    <Badge>{comment.author.role}</Badge>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-[color:var(--muted-ink)]">
                  {date.primary}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-[color:var(--muted-ink)]">
                <MessageCircleMore className="size-4" />
                {comment.replies.length}
              </div>
            </div>
            <p className="text-sm leading-7 text-[color:var(--ink)]">{comment.body}</p>
            {comment.replies.length ? (
              <div className="space-y-3 border-l border-[color:var(--line)] pl-4">
                <CommentList comments={comment.replies} locale={locale} showRoleBadges={showRoleBadges} />
              </div>
            ) : null}
          </Card>
        );
      })}
    </div>
  );
}
