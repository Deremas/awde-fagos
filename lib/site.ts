import type { FeatureKey, LocaleCode } from "@/lib/types";

export const siteConfig = {
  name: "Awde Fagos",
  amharicName: "ዐውደ ፋጎስ",
  description:
    "A discussion-centered editorial platform for science, philosophy, theology, and deep public reasoning.",
  amharicDescription:
    "ስለ ሳይንስ፣ ፍልስፍና፣ ሥነ መለኮት እና የህዝብ አስተሳሰብ ውይይቶች የሚያተኩር የጽሑፍ መድረክ።",
  primaryLocale: "am" as LocaleCode,
  secondaryLocale: "en" as LocaleCode,
  timeZone: "Africa/Addis_Ababa",
  contact: {
    email: "editor@awdefagos.com",
    responseWindow: "Usually within two working days",
  },
};

export const mainNav: Array<{
  href: string;
  label: string;
  fallbackLabel: string;
  feature?: FeatureKey;
}> = [
  { href: "/", label: "መነሻ", fallbackLabel: "Home" },
  { href: "/posts", label: "ጽሑፎች", fallbackLabel: "Writings" },
  { href: "/videos", label: "ቪዲዮዎች", fallbackLabel: "Videos", feature: "videoPublishing" },
  { href: "/about", label: "ስለ እኛ", fallbackLabel: "About" },
  { href: "/membership", label: "አባልነት", fallbackLabel: "Membership", feature: "membership" },
  { href: "/contact", label: "አግኙን", fallbackLabel: "Contact", feature: "contact" },
];

export const adminNav: Array<{
  href: string;
  label: string;
  description: string;
  feature?: FeatureKey;
}> = [
  {
    href: "/admin",
    label: "Overview",
    description: "KPI snapshot, activity, and publishing pressure.",
  },
  {
    href: "/admin/posts",
    label: "Posts",
    description: "All drafts, scheduled items, live posts, and archives.",
  },
  {
    href: "/admin/review",
    label: "Reviews",
    description: "Editorial review, change requests, and approvals.",
  },
  {
    href: "/admin/draft-requests",
    label: "Draft Requests",
    description: "Decide who can start writing in the system.",
  },
  {
    href: "/admin/edit-requests",
    label: "Edit Requests",
    description: "Handle post-publication changes without direct edits.",
  },
  {
    href: "/admin/categories",
    label: "Categories",
    description: "Manage the editorial subject structure.",
  },
  {
    href: "/admin/users",
    label: "Users",
    description: "Roles, permissions, membership, and author access.",
  },
  {
    href: "/admin/comments",
    label: "Comments",
    description: "Moderate public discussion and thread health.",
  },
  {
    href: "/admin/settings",
    label: "Settings",
    description: "Editorial rules, defaults, and public behavior.",
  },
  {
    href: "/admin/posts/new",
    label: "New Draft",
    description: "Open the rich editor and prepare a revision.",
  },
  {
    href: "/admin/tags",
    label: "Tags",
    description: "Track discovery labels and topic reuse.",
  },
  {
    href: "/admin/analytics",
    label: "Analytics",
    description: "Views, reactions, and publishing performance.",
    feature: "analyticsDashboard",
  },
];
