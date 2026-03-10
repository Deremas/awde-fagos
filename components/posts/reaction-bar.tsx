"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Lightbulb, MessageSquareHeart, ThumbsDown } from "lucide-react";

import { Card } from "@/components/ui/card";
import {
  buildAuthHref,
  clearPendingPostIntent,
  readPendingPostIntent,
  stripHash,
  writePendingPostIntent,
} from "@/lib/post-auth-intent";
import { formatMetricCount } from "@/lib/post-metrics";
import type { LocaleCode, ReactionSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

const reactionMeta = [
  { key: "LIKE", label: "Like", icon: MessageSquareHeart },
  { key: "LOVE", label: "Love", icon: Heart },
  { key: "INSIGHTFUL", label: "Insightful", icon: Lightbulb },
  { key: "DISAGREE", label: "Disagree", icon: ThumbsDown },
] as const;

type ReactionKey = (typeof reactionMeta)[number]["key"];

export function ReactionBar({
  reactions,
  locale,
  canReact,
  postId,
  postPath,
  viewerReaction,
}: {
  reactions: ReactionSummary;
  locale: LocaleCode;
  canReact: boolean;
  postId: string;
  postPath: string;
  viewerReaction?: ReactionKey | null;
}) {
  const router = useRouter();
  const [selectedReaction, setSelectedReaction] = useState<ReactionKey | null>(viewerReaction ?? null);
  const [counts, setCounts] = useState(reactions);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!canReact) {
      return;
    }

    const pendingIntent = readPendingPostIntent();

    if (
      !pendingIntent ||
      pendingIntent.intent !== "reaction" ||
      !pendingIntent.reaction ||
      stripHash(pendingIntent.next) !== postPath
    ) {
      return;
    }

    void submitReaction(pendingIntent.reaction);
  }, [canReact, postPath, postId]);

  useEffect(() => {
    setCounts(reactions);
  }, [reactions]);

  useEffect(() => {
    setSelectedReaction(viewerReaction ?? null);
  }, [viewerReaction]);

  function handleReaction(nextReaction: ReactionKey) {
    if (!canReact) {
      writePendingPostIntent({
        intent: "reaction",
        next: postPath,
        reaction: nextReaction,
      });
      router.push(
        buildAuthHref("/login", {
          intent: "reaction",
          next: postPath,
          reaction: nextReaction,
        }),
      );
      return;
    }

    void submitReaction(nextReaction);
  }

  async function submitReaction(nextReaction: ReactionKey) {
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/posts/${postId}/reactions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          type: nextReaction,
        }),
      });

      if (response.status === 401) {
        writePendingPostIntent({
          intent: "reaction",
          next: postPath,
          reaction: nextReaction,
        });
        router.push(
          buildAuthHref("/login", {
            intent: "reaction",
            next: postPath,
            reaction: nextReaction,
          }),
        );
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to save your reaction right now.");
      }

      const data = (await response.json()) as {
        reactions: ReactionSummary;
        selectedReaction: ReactionKey | null;
      };

      setCounts(data.reactions);
      setSelectedReaction(data.selectedReaction);
      clearPendingPostIntent();
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to save your reaction right now.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      <Card className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
        {reactionMeta.map((item) => {
          const Icon = item.icon;
          const active = selectedReaction === item.key;

          return (
            <button
              className={cn(
                "flex items-center justify-between rounded-[1.25rem] border px-4 py-3 text-left transition",
                active
                  ? "border-[color:var(--accent)] bg-[color:var(--paper-elevated)] shadow-sm"
                  : "border-[color:var(--line)] bg-[color:var(--paper-elevated)] hover:border-[color:var(--accent)]",
                isSubmitting ? "cursor-wait opacity-75" : "",
              )}
              disabled={isSubmitting}
              key={item.key}
              onClick={() => handleReaction(item.key)}
              type="button"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-[color:var(--ink)]">
                <Icon
                  className={cn(
                    "size-4",
                    active ? "text-[color:var(--accent)]" : "text-[color:var(--accent-strong)]",
                  )}
                />
                {item.label}
              </div>
              <span className="text-sm text-[color:var(--muted-ink)]">
                {formatMetricCount(counts[item.key], locale)}
              </span>
            </button>
          );
        })}
      </Card>

      <p className="text-sm text-[color:var(--muted-ink)]">
        {error
          ? error
          : canReact
            ? "Choose one reaction to respond to this post. Your selection is saved to the database."
            : "Tap a reaction to log in first. After login, you return here and the selected reaction is applied."}
      </p>
    </div>
  );
}
