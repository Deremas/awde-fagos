import type { FaviconPreference } from "@/lib/types";

export const defaultFaviconPreference: FaviconPreference = "mark";

export function resolveFaviconPreference(value?: string): FaviconPreference {
  return value === "orbit" || value === "accent" || value === "mark"
    ? value
    : defaultFaviconPreference;
}

export function resolveFaviconHref(preference: FaviconPreference) {
  switch (preference) {
    case "orbit":
      return "/favicon-orbit.svg";
    case "accent":
      return "/favicon-accent.svg";
    case "mark":
    default:
      return "/favicon-mark.svg";
  }
}
