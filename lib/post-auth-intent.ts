import type { ReactionType } from "@/lib/types";

export type PostAuthIntent = "reaction" | "comment";

export type PendingPostIntent = {
  intent: PostAuthIntent;
  next: string;
  reaction?: ReactionType;
  createdAt: number;
};

export const PENDING_POST_INTENT_STORAGE_KEY = "awde-fagos.pending-post-intent";

const pendingIntentTtlMs = 1000 * 60 * 60 * 24;

const validIntents = ["reaction", "comment"] as const;
const validReactions = ["LIKE", "LOVE", "INSIGHTFUL", "DISAGREE"] as const;

export function isPostAuthIntent(value: string | null | undefined): value is PostAuthIntent {
  return validIntents.includes(value as PostAuthIntent);
}

export function isReactionType(value: string | null | undefined): value is ReactionType {
  return validReactions.includes(value as ReactionType);
}

export function sanitizeNextPath(value: string | null | undefined, fallback = "/") {
  const normalized = value?.trim();

  if (!normalized || !normalized.startsWith("/") || normalized.startsWith("//")) {
    return fallback;
  }

  return normalized;
}

export function stripHash(path: string) {
  return sanitizeNextPath(path).split("#")[0] ?? "/";
}

export function buildAuthHref(
  pathname: "/login" | "/signup",
  options?: {
    intent?: PostAuthIntent | null;
    next?: string | null;
    reaction?: ReactionType | null;
  },
) {
  const params = new URLSearchParams();

  if (options?.intent) {
    params.set("intent", options.intent);
  }

  if (options?.next) {
    params.set("next", sanitizeNextPath(options.next));
  }

  if (options?.reaction) {
    params.set("reaction", options.reaction);
  }

  const query = params.toString();

  return query ? `${pathname}?${query}` : pathname;
}

export function writePendingPostIntent(intent: {
  intent: PostAuthIntent;
  next: string;
  reaction?: ReactionType | null;
}) {
  if (typeof window === "undefined") {
    return;
  }

  const payload: PendingPostIntent = {
    createdAt: Date.now(),
    intent: intent.intent,
    next: sanitizeNextPath(intent.next),
    ...(intent.reaction ? { reaction: intent.reaction } : {}),
  };

  window.localStorage.setItem(PENDING_POST_INTENT_STORAGE_KEY, JSON.stringify(payload));
}

export function readPendingPostIntent() {
  if (typeof window === "undefined") {
    return null;
  }

  const rawValue = window.localStorage.getItem(PENDING_POST_INTENT_STORAGE_KEY);

  if (!rawValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<PendingPostIntent>;

    if (!isPostAuthIntent(parsed.intent) || typeof parsed.createdAt !== "number") {
      clearPendingPostIntent();
      return null;
    }

    if (Date.now() - parsed.createdAt > pendingIntentTtlMs) {
      clearPendingPostIntent();
      return null;
    }

    const next = sanitizeNextPath(parsed.next);

    if (parsed.reaction && !isReactionType(parsed.reaction)) {
      clearPendingPostIntent();
      return null;
    }

    return {
      createdAt: parsed.createdAt,
      intent: parsed.intent,
      next,
      ...(parsed.reaction ? { reaction: parsed.reaction } : {}),
    } satisfies PendingPostIntent;
  } catch {
    clearPendingPostIntent();
    return null;
  }
}

export function clearPendingPostIntent() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(PENDING_POST_INTENT_STORAGE_KEY);
}
