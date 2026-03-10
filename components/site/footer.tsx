import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  Clock3,
  Globe2,
  ShieldCheck,
} from "lucide-react";

import { categories } from "@/data/editorial-fixtures";
import { Button } from "@/components/ui/button";
import { mainNav, siteConfig } from "@/lib/site";
import type { LocaleCode } from "@/lib/types";

export function SiteFooter({ locale }: { locale: LocaleCode }) {
  const year = new Date().getFullYear();
  const footerNav = mainNav.map((item) => ({
    href: item.href,
    label: locale === "am" ? item.label : item.fallbackLabel,
  }));

  return (
    <footer className="mt-8 border-t border-[color:var(--line)] bg-[color:color-mix(in_oklab,var(--panel)_92%,var(--paper))]">
      <div className="mx-auto max-w-[88rem] px-4 py-4 sm:px-6 sm:py-5 lg:px-10 lg:py-6">
        <div className="rounded-[1.45rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-4 sm:p-5">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative h-11 w-11 overflow-hidden rounded-[0.95rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)]">
                  <Image
                    alt="Awde Fagos logo"
                    className="object-cover"
                    fill
                    sizes="44px"
                    src="/awde_fagos_logo.jpg"
                  />
                </div>
                <div>
                  <p className="font-[family-name:var(--font-display)] text-base text-[color:var(--ink)]">
                    {siteConfig.amharicName}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
                    {siteConfig.name}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
                  {locale === "am" ? "የህትመት ዕይታ" : "Editorial publication"}
                </p>
                <h2 className="max-w-[28rem] font-[family-name:var(--font-display)] text-[clamp(1.25rem,1.8vw,1.75rem)] leading-[1.04] text-[color:var(--ink)]">
                  {locale === "am"
                    ? "ርዕስ፣ ሚዲያ እና ውይይት በአንድ የንባብ ቅርጽ የሚቆዩበት መድረክ።"
                    : "Titles, media, and discussion stay part of one readable story."}
                </h2>
                <p className="max-w-[32rem] text-[0.9rem] leading-6 text-[color:var(--muted-ink)]">
                  {locale === "am"
                    ? "ጽሑፎች፣ ቪዲዮዎች እና ሰነዶች በቀላል እና ተመጣጣኝ የህትመት አቀራረብ ይቀርባሉ።"
                    : "Essays, videos, and document releases share one calmer publication rhythm."}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <FooterChip
                  icon={Globe2}
                  text={locale === "am" ? "አማርኛ + English" : "Amharic + English"}
                />
                <FooterChip
                  icon={Clock3}
                  text={locale === "am" ? "አዲስ አበባ ሰዓት" : "Addis Ababa time"}
                />
                <FooterChip
                  icon={ShieldCheck}
                  text={locale === "am" ? "ማሻሻያ በፊት ህትመት" : "Revision-first publishing"}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link href="/posts">
                    {locale === "am" ? "አዲስ ጽሑፎች" : "Browse posts"}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href="/contact">{locale === "am" ? "አግኙን" : "Contact"}</Link>
                </Button>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <FooterList
                icon={BookMarked}
                items={[
                  ...footerNav,
                  { href: "/search", label: locale === "am" ? "ፍለጋ" : "Search" },
                ]}
                title={locale === "am" ? "አቅጣጫ" : "Navigate"}
              />

              <FooterList
                icon={Globe2}
                items={categories.slice(0, 6).map((category) => ({
                  href: `/category/${category.slug}`,
                  label: category.name,
                }))}
                title={locale === "am" ? "ርዕሶች" : "Subjects"}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-[color:var(--line)] pt-3 text-sm text-[color:var(--muted-ink)] md:flex-row md:items-center md:justify-between">
            <p>
              © {year} Awde Fagos Discussion Club.{" "}
              {locale === "am" ? "ሁሉም መብቶች የተጠበቁ ናቸው።" : "All rights reserved."}
            </p>

            <div className="flex flex-wrap gap-2">
              <FooterChip
                icon={Globe2}
                text={locale === "am" ? "የቋንቋ ህትመት" : "Multilingual publishing"}
              />
              <FooterChip icon={Clock3} text={siteConfig.timeZone} />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterList({
  icon: Icon,
  title,
  items,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  items: Array<{ href: string; label: string }>;
}) {
  return (
    <div className="rounded-[1.1rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] p-3.5">
      <div className="flex items-center gap-2 text-[color:var(--ink)]">
        <Icon className="size-4" />
        <p className="text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted-ink)]">
          {title}
        </p>
      </div>

      <div className="mt-2.5 grid gap-1">
        {items.map((item) => (
          <Link
            className="flex items-center justify-between rounded-[0.85rem] px-2.5 py-1.5 text-sm font-medium text-[color:var(--ink)] transition hover:bg-[color:var(--panel)]"
            href={item.href}
            key={item.href}
          >
            <span>{item.label}</span>
            <ArrowUpRight className="size-4 text-[color:var(--muted-ink)]" />
          </Link>
        ))}
      </div>
    </div>
  );
}

function FooterChip({
  icon: Icon,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-3 py-1.5 text-xs font-medium text-[color:var(--muted-ink)]">
      <Icon className="size-3.5" />
      {text}
    </span>
  );
}
