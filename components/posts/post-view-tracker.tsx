"use client";

import { useEffect } from "react";

const visitorStorageKey = "awde_fagos_visitor_id";

export function PostViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    const visitorId = getOrCreateVisitorId();

    void fetch(`/api/posts/${postId}/views`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        visitorId,
      }),
    });
  }, [postId]);

  return null;
}

function getOrCreateVisitorId() {
  const existing = window.localStorage.getItem(visitorStorageKey);

  if (existing) {
    return existing;
  }

  const nextVisitorId = crypto.randomUUID();
  window.localStorage.setItem(visitorStorageKey, nextVisitorId);

  return nextVisitorId;
}
