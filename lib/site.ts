import type { LocaleCode } from "@/lib/types";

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

export const mainNav = [
  { href: "/", label: "መነሻ", fallbackLabel: "Home" },
  { href: "/posts", label: "ጽሑፎች", fallbackLabel: "Writings" },
  { href: "/videos", label: "ቪዲዮዎች", fallbackLabel: "Videos" },
  { href: "/about", label: "ስለ እኛ", fallbackLabel: "About" },
  { href: "/membership", label: "አባልነት", fallbackLabel: "Membership" },
  { href: "/contact", label: "አግኙን", fallbackLabel: "Contact" },
];

export const adminNav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/posts/new", label: "New Draft" },
  { href: "/admin/review", label: "Review Queue" },
  { href: "/admin/draft-requests", label: "Draft Requests" },
  { href: "/admin/edit-requests", label: "Edit Requests" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/tags", label: "Tags" },
  { href: "/admin/comments", label: "Comments" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/analytics", label: "Analytics" },
];
