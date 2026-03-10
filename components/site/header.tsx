import Image from "next/image";
import Link from "next/link";
import { Menu, Search } from "lucide-react";

import {
  PreferenceToggle,
  ThemeToggleButton,
} from "@/components/site/preference-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mainNav, siteConfig } from "@/lib/site";
import type { LocaleCode, ThemePreference } from "@/lib/types";

export function SiteHeader({
  locale,
  theme,
}: {
  locale: LocaleCode;
  theme: ThemePreference;
}) {
  const navItems = mainNav.map((item) => ({
    href: item.href,
    label: locale === "am" ? item.label : item.fallbackLabel,
  }));

  return (
    <header className="sticky top-0 z-40 border-b border-[color:var(--line)] bg-[color:color-mix(in_oklab,var(--paper)_92%,transparent)] backdrop-blur-xl">
      <div className="mx-auto hidden w-full max-w-[88rem] grid-cols-[auto_minmax(0,1fr)_minmax(12rem,15rem)_auto] items-center gap-4 px-6 py-4 xl:grid xl:px-10">
        <Link className="inline-flex min-w-0 items-center gap-3" href="/">
          <div className="relative h-11 w-11 overflow-hidden rounded-[1rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)]">
            <Image
              alt="Awde Fagos logo"
              className="object-cover"
              fill
              sizes="44px"
              src="/awde_fagos_logo.jpg"
            />
          </div>
          <div className="min-w-0 leading-none">
            <p className="truncate font-[family-name:var(--font-display)] text-[1.05rem] text-[color:var(--ink)]">
              {siteConfig.amharicName}
            </p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.28em] text-[color:var(--muted-ink)]">
              {siteConfig.name}
            </p>
          </div>
        </Link>

        <nav className="flex min-w-0 items-center justify-center gap-0.5">
          {navItems.map((item) => (
            <Link
              className="rounded-full px-2.5 py-2 text-[0.94rem] font-medium text-[color:var(--muted-ink)] transition hover:bg-[color:var(--paper-elevated)] hover:text-[color:var(--ink)]"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <form action="/search" className="relative min-w-0">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[color:var(--muted-ink)]" />
          <Input
            className="h-10 pl-10"
            name="q"
            placeholder={locale === "am" ? "ፈልግ..." : "Search Awde Fagos"}
          />
        </form>

        <div className="flex items-center gap-1.5">
          <PreferenceToggle
            buttonClassName="min-w-[2.4rem]"
            cookieKey="locale"
            options={[
              { label: "EN", value: "en" },
              { label: "AM", value: "am" },
            ]}
            trackClassName="bg-[color:var(--paper-elevated)]"
            value={locale}
          />
          <ThemeToggleButton theme={theme} />
          <Button asChild className="h-10 px-4" size="sm" variant="outline">
            <Link href="/login">{locale === "am" ? "ግባ" : "Login"}</Link>
          </Button>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[88rem] items-center justify-between gap-3 px-4 py-3 sm:px-6 xl:hidden">
        <div className="min-w-0 flex-1">
          <Link className="inline-flex min-w-0 items-center gap-3" href="/">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[1rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)]">
              <Image
                alt="Awde Fagos logo"
                className="object-cover"
                fill
                sizes="40px"
                src="/awde_fagos_logo.jpg"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-display)] text-base text-[color:var(--ink)]">
                {siteConfig.amharicName}
              </p>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[color:var(--muted-ink)]">
                {siteConfig.name}
              </p>
            </div>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <PreferenceToggle
            buttonClassName="min-w-[2.35rem]"
            className="shrink-0"
            cookieKey="locale"
            options={[
              { label: "EN", value: "en" },
              { label: "AM", value: "am" },
            ]}
            trackClassName="bg-[color:var(--paper-elevated)]"
            value={locale}
          />
          <ThemeToggleButton theme={theme} />

          <details className="group relative">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-[color:var(--line)] bg-[color:var(--paper-elevated)] text-[color:var(--ink)] shadow-sm transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent-strong)] [&::-webkit-details-marker]:hidden">
              <Menu className="size-4" />
            </summary>

            <div className="absolute right-0 top-[calc(100%+0.75rem)] w-[min(19rem,calc(100vw-2rem))] rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.12)]">
              <nav className="grid gap-1">
                {navItems.map((item) => (
                  <Link
                    className="rounded-[1rem] px-3 py-2.5 text-sm font-medium text-[color:var(--ink)] transition hover:bg-[color:var(--paper-elevated)]"
                    href={item.href}
                    key={item.href}
                  >
                    {item.label}
                  </Link>
                ))}

                <Link
                  className="flex items-center gap-2 rounded-[1rem] px-3 py-2.5 text-sm font-medium text-[color:var(--ink)] transition hover:bg-[color:var(--paper-elevated)]"
                  href="/search"
                >
                  <Search className="size-4 text-[color:var(--muted-ink)]" />
                  {locale === "am" ? "ፍለጋ" : "Search"}
                </Link>
              </nav>

              <div className="mt-3 border-t border-[color:var(--line)] pt-3">
                <Button asChild className="w-full" size="sm" variant="outline">
                  <Link href="/login">{locale === "am" ? "ግባ" : "Login"}</Link>
                </Button>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
