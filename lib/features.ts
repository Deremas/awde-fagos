import { env } from "@/lib/env";
import type { FeatureFlags, FeatureKey, PostRecord } from "@/lib/types";

type FeatureGroup =
  | "Discovery"
  | "Publishing"
  | "Community"
  | "Experience"
  | "Operations";

export type FeatureDefinition = {
  key: FeatureKey;
  label: string;
  description: string;
  group: FeatureGroup;
  defaultEnabled: boolean;
};

export const featureDefinitions: FeatureDefinition[] = [
  {
    key: "search",
    label: "Search",
    description: "Header search, search page, and archive query flow.",
    group: "Discovery",
    defaultEnabled: true,
  },
  {
    key: "recentDispatches",
    label: "Recent dispatches",
    description: "Homepage stream of recent publication items beside the lead story.",
    group: "Discovery",
    defaultEnabled: true,
  },
  {
    key: "subjectDirectory",
    label: "Subject directory",
    description: "Homepage subject grid and footer subject listing.",
    group: "Discovery",
    defaultEnabled: true,
  },
  {
    key: "videoPublishing",
    label: "Video publishing",
    description: "Video posts in public listings, navigation, and dedicated video page.",
    group: "Publishing",
    defaultEnabled: true,
  },
  {
    key: "documentPublishing",
    label: "Document publishing",
    description: "Document-first posts in public listings and discovery surfaces.",
    group: "Publishing",
    defaultEnabled: true,
  },
  {
    key: "membership",
    label: "Membership",
    description: "Membership page and member-oriented public navigation.",
    group: "Publishing",
    defaultEnabled: true,
  },
  {
    key: "reactions",
    label: "Reactions",
    description: "Post reaction bar and reaction write API.",
    group: "Community",
    defaultEnabled: true,
  },
  {
    key: "roleBadges",
    label: "Role badges",
    description: "Role badges beside public comments when users allow them.",
    group: "Community",
    defaultEnabled: true,
  },
  {
    key: "communityHighlights",
    label: "Community highlights",
    description: "Homepage section for stories readers are already responding to.",
    group: "Community",
    defaultEnabled: true,
  },
  {
    key: "contact",
    label: "Contact desk",
    description: "Public contact page, form, and contact submission API.",
    group: "Operations",
    defaultEnabled: true,
  },
  {
    key: "analyticsDashboard",
    label: "Analytics dashboard",
    description: "Admin analytics route and navigation entry.",
    group: "Operations",
    defaultEnabled: true,
  },
  {
    key: "localeSwitcher",
    label: "Locale switcher",
    description: "Language preference toggle in the public site header.",
    group: "Experience",
    defaultEnabled: true,
  },
  {
    key: "themeSwitcher",
    label: "Theme switcher",
    description: "Theme preference toggle in the public site header.",
    group: "Experience",
    defaultEnabled: true,
  },
];

export const featureKeys = featureDefinitions.map((feature) => feature.key) as FeatureKey[];

export const defaultFeatureFlags = Object.fromEntries(
  featureDefinitions.map((feature) => [feature.key, feature.defaultEnabled]),
) as FeatureFlags;

export function resolveFeatureFlags(overrides?: Partial<FeatureFlags>): FeatureFlags {
  return {
    ...defaultFeatureFlags,
    ...coerceFeatureFlagOverrides(overrides),
    ...getEnvironmentFeatureOverrides(),
  };
}

export function coerceFeatureFlagOverrides(value: unknown): Partial<FeatureFlags> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  const record = value as Record<string, unknown>;
  const flags: Partial<FeatureFlags> = {};

  for (const key of featureKeys) {
    const normalized = normalizeBoolean(record[key]);

    if (typeof normalized === "boolean") {
      flags[key] = normalized;
    }
  }

  return flags;
}

export function getEnvironmentFeatureOverrides(): Partial<FeatureFlags> {
  return parseFeatureOverrideString(env.featureOverrides);
}

export function getFeatureDefinitionsByGroup() {
  const groups = new Map<FeatureGroup, FeatureDefinition[]>();

  for (const definition of featureDefinitions) {
    const list = groups.get(definition.group) ?? [];
    list.push(definition);
    groups.set(definition.group, list);
  }

  return [...groups.entries()].map(([group, items]) => ({
    group,
    items,
  }));
}

export function isFeatureLockedByEnvironment(key: FeatureKey) {
  return Object.prototype.hasOwnProperty.call(getEnvironmentFeatureOverrides(), key);
}

export function getFeatureLockValue(key: FeatureKey) {
  return getEnvironmentFeatureOverrides()[key];
}

export function filterPublicPostsByFeatures(posts: PostRecord[], featureFlags: FeatureFlags) {
  return posts.filter((post) => isPublicPostEnabled(post, featureFlags));
}

export function isPublicPostEnabled(post: PostRecord, featureFlags: FeatureFlags) {
  if (post.type === "VIDEO" && !featureFlags.videoPublishing) {
    return false;
  }

  if (post.type === "DOCUMENT" && !featureFlags.documentPublishing) {
    return false;
  }

  return true;
}

function parseFeatureOverrideString(input?: string): Partial<FeatureFlags> {
  if (!input) {
    return {};
  }

  const parsed: Partial<FeatureFlags> = {};

  for (const item of input.split(/[,\n;]/)) {
    const trimmed = item.trim();

    if (!trimmed) {
      continue;
    }

    const [rawKey, rawValue] = trimmed.split(/[:=]/, 2).map((part) => part?.trim());

    if (!rawKey || !rawValue || !featureKeys.includes(rawKey as FeatureKey)) {
      continue;
    }

    const normalized = normalizeBoolean(rawValue);

    if (typeof normalized === "boolean") {
      parsed[rawKey as FeatureKey] = normalized;
    }
  }

  return parsed;
}

function normalizeBoolean(value: unknown) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    if (value === 1) {
      return true;
    }

    if (value === 0) {
      return false;
    }
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (["true", "1", "on", "enabled", "yes"].includes(normalized)) {
      return true;
    }

    if (["false", "0", "off", "disabled", "no"].includes(normalized)) {
      return false;
    }
  }

  return undefined;
}
