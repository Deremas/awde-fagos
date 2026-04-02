import Image from "next/image";
import Link from "next/link";

import { categories } from "@/data/editorial-fixtures";
import { mainNav, siteConfig } from "@/lib/site";
import type { FeatureFlags, LocaleCode } from "@/lib/types";

const PRIMARY_NAV_PATHS = new Set(["/", "/posts", "/videos", "/about"]);

export function SiteFooter({
  locale,
  featureFlags,
}: {
  locale: LocaleCode;
  featureFlags: FeatureFlags;
}) {
  const year = 2026;
  const navigation = mainNav
    .filter((item) => PRIMARY_NAV_PATHS.has(item.href))
    .filter((item) => !item.feature || featureFlags[item.feature])
    .map((item) => ({
      href: item.href,
      label: locale === "am" ? item.label : item.fallbackLabel,
    }));
  const utilityLinks = mainNav
    .filter((item) => !PRIMARY_NAV_PATHS.has(item.href))
    .filter((item) => !item.feature || featureFlags[item.feature])
    .map((item) => ({
      href: item.href,
      label: locale === "am" ? item.label : item.fallbackLabel,
    }));
  const subjects = categories.slice(0, 3);

  return (
    <footer className="border-t border-[color:var(--line)]">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,0.8fr))]">
          <div className="space-y-4">
            <Link className="inline-flex items-center gap-3" href="/">
              <div className="relative h-11 w-11 overflow-hidden rounded-[14px] border border-[color:var(--line)] bg-[color:var(--panel)]">
                <Image
                  alt="Awde Fagos logo"
                  className="object-cover"
                  fill
                  sizes="44px"
                  src="/awde_fagos_logo.jpg"
                />
              </div>
              <div>
                <p className="font-[family-name:var(--font-display)] text-[1.05rem] text-[color:var(--ink)]">
                  {siteConfig.amharicName}
                </p>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                  {siteConfig.name}
                </p>
              </div>
            </Link>
            <p className="max-w-[30rem] text-sm leading-7 text-[color:var(--muted-ink)]">
              {locale === "am"
                ? "ጽሑፍ፣ ቪዲዮ እና ውይይት በአንድ የንባብ አቀራረብ የሚገናኙበት የህትመት መድረክ።"
                : "An editorial publication for multilingual essays, videos, and public reasoning."}
            </p>
          </div>

          <FooterColumn items={navigation} title={locale === "am" ? "መንገዶች" : "Navigation"} />
          <FooterColumn
            items={utilityLinks.length ? utilityLinks : [{ href: `mailto:${siteConfig.contact.email}`, label: siteConfig.contact.email }]}
            title={locale === "am" ? "ግንኙነት" : "Contact"}
          />
          <FooterColumn
            items={subjects.map((subject) => ({
              href: `/category/${subject.slug}`,
              label: subject.name,
            }))}
            title={locale === "am" ? "ርዕሶች" : "Subjects"}
          />
        </div>

        <div className="mt-8 border-t border-[color:var(--line)] pt-4 text-sm text-[color:var(--muted-ink)]">
          © {year} Awde Fagos
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  items,
}: {
  title: string;
  items: Array<{ href: string; label: string }>;
}) {
  return (
    <div className="space-y-3">
      <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
        {title}
      </p>
      <div className="grid gap-2">
        {items.map((item) => (
          <Link className="text-sm text-[color:var(--ink)] transition hover:text-[color:var(--accent)]" href={item.href} key={item.href}>
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
