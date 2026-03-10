"use client";

import { useEffect } from "react";

export function FaviconSync({ href }: { href: string }) {
  useEffect(() => {
    updateFaviconLink("icon", href);
    updateFaviconLink("shortcut icon", href);
  }, [href]);

  return null;
}

function updateFaviconLink(rel: string, href: string) {
  let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;

  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    document.head.appendChild(link);
  }

  link.type = "image/svg+xml";
  link.href = href;
}
