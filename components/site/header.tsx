"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";
import { Menu, Search, X } from "lucide-react";

import { SearchOverlay } from "@/components/search/search-overlay";
import {
  PreferenceToggle,
  ThemeToggleButton,
} from "@/components/site/preference-toggle";
import { Button } from "@/components/ui/button";
import { mainNav, siteConfig } from "@/lib/site";
import type {
  FeatureFlags,
  LocaleCode,
  SearchOverlayData,
  ThemePreference,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const PRIMARY_NAV_PATHS = new Set(["/", "/posts", "/videos", "/about"]);

export function SiteHeader({
  locale,
  theme,
  featureFlags,
  searchData,
}: {
  locale: LocaleCode;
  theme: ThemePreference;
  featureFlags: FeatureFlags;
  searchData: SearchOverlayData;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const initialSearchQuery = searchParams.get("q")?.trim() ?? "";
  const shouldOpenSearchFromUrl = searchParams.get("search") === "1";

  const navItems = mainNav
    .filter((item) => PRIMARY_NAV_PATHS.has(item.href))
    .filter((item) => !item.feature || featureFlags[item.feature])
    .map((item) => ({
      href: item.href,
      label: locale === "am" ? item.label : item.fallbackLabel,
    }));
  const utilityItems = mainNav
    .filter((item) => !PRIMARY_NAV_PATHS.has(item.href))
    .filter((item) => !item.feature || featureFlags[item.feature])
    .map((item) => ({
      href: item.href,
      label: locale === "am" ? item.label : item.fallbackLabel,
    }));
  const searchLabel = locale === "am" ? "ፍለጋ" : "Search";
  const loginLabel = locale === "am" ? "ግባ" : "Login";

  useEffect(() => {
    if (featureFlags.search && shouldOpenSearchFromUrl) {
      setIsSearchOpen(true);
    }
  }, [featureFlags.search, shouldOpenSearchFromUrl]);

  useEffect(() => {
    if (!isMenuOpen && !isSearchOpen) {
      document.body.style.removeProperty("overflow");
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.removeProperty("overflow");
    };
  }, [isMenuOpen, isSearchOpen]);

  const handleGlobalKeys = useEffectEvent((event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && featureFlags.search) {
      event.preventDefault();
      setIsSearchOpen(true);
      setIsMenuOpen(false);
      return;
    }

    if (event.key === "Escape") {
      if (isSearchOpen) {
        event.preventDefault();
        handleCloseSearch();
      }

      if (isMenuOpen) {
        setIsMenuOpen(false);
      }
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", handleGlobalKeys);

    return () => window.removeEventListener("keydown", handleGlobalKeys);
  }, [handleGlobalKeys]);

  function handleCloseSearch() {
    setIsSearchOpen(false);

    if (!shouldOpenSearchFromUrl) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete("search");
    nextParams.delete("q");
    const serializedParams = nextParams.toString();
    const nextUrl = serializedParams ? `${pathname}?${serializedParams}` : pathname;

    router.replace(nextUrl, { scroll: false });
  }

  function handleOpenSearch() {
    setIsMenuOpen(false);
    setIsSearchOpen(true);
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[color:var(--line)] bg-[color:color-mix(in_srgb,var(--paper)_92%,white_8%)] backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-[1200px] items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link className="inline-flex min-w-0 items-center gap-3" href="/">
            <div className="relative h-11 w-11 overflow-hidden rounded-[14px] border border-[color:var(--line)] bg-[color:var(--panel)]">
              <Image
                alt="Awde Fagos logo"
                className="object-cover"
                fill
                sizes="44px"
                src="/awde_fagos_logo.jpg"
              />
            </div>
            <div className="min-w-0 leading-none">
              <p className="truncate font-[family-name:var(--font-display)] text-[1.08rem] text-[color:var(--ink)]">
                {siteConfig.amharicName}
              </p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
                {siteConfig.name}
              </p>
            </div>
          </Link>

          <nav className="hidden min-w-0 flex-1 items-center justify-start gap-1 lg:flex">
            {navItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  className={cn(
                    "rounded-[12px] px-3 py-2 text-sm transition",
                    active
                      ? "bg-[color:var(--panel-strong)] text-[color:var(--ink)]"
                      : "text-[color:var(--muted-ink)] hover:bg-[color:var(--panel)] hover:text-[color:var(--ink)]",
                  )}
                  href={item.href}
                  key={item.href}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            {featureFlags.search ? (
              <button
                className="inline-flex h-10 items-center gap-2 rounded-[12px] border border-[color:var(--line)] bg-[color:var(--panel)] px-3 text-sm text-[color:var(--ink)] transition hover:border-[color:var(--accent)]"
                onClick={handleOpenSearch}
                type="button"
              >
                <Search className="size-4 text-[color:var(--muted-ink)]" />
                <span>{searchLabel}</span>
                <span className="rounded-[9px] border border-[color:var(--line)] px-1.5 py-0.5 text-[0.68rem] text-[color:var(--muted-ink)]">
                  Ctrl K
                </span>
              </button>
            ) : null}
            {featureFlags.localeSwitcher ? (
              <PreferenceToggle
                buttonClassName="min-w-[2.55rem]"
                cookieKey="locale"
                options={[
                  { label: "EN", value: "en" },
                  { label: "AM", value: "am" },
                ]}
                trackClassName="bg-[color:var(--panel)]"
                value={locale}
              />
            ) : null}
            {featureFlags.themeSwitcher ? <ThemeToggleButton theme={theme} /> : null}
            <Button asChild className="h-10 px-4" variant="outline">
              <Link href="/login">{loginLabel}</Link>
            </Button>
          </div>

          <div className="ml-auto flex items-center gap-2 lg:hidden">
            {featureFlags.search ? (
              <Button
                aria-label={searchLabel}
                className="h-10 w-10 px-0"
                onClick={handleOpenSearch}
                type="button"
                variant="outline"
              >
                <Search className="size-4" />
              </Button>
            ) : null}
            <Button
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              className="h-10 w-10 px-0"
              onClick={() => setIsMenuOpen((current) => !current)}
              type="button"
              variant="outline"
            >
              {isMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </Button>
          </div>
        </div>
      </header>

      {isMenuOpen ? (
        <div className="fixed inset-0 z-50 bg-black/18 backdrop-blur-sm lg:hidden" onClick={closeMenu}>
          <aside
            className="ml-auto flex h-full w-[min(22rem,92vw)] flex-col gap-6 border-l border-[color:var(--line)] bg-[color:var(--paper)] px-5 py-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                Menu
              </p>
              <Button
                aria-label="Close menu"
                className="h-10 w-10 px-0"
                onClick={closeMenu}
                type="button"
                variant="outline"
              >
                <X className="size-4" />
              </Button>
            </div>

            <nav className="grid gap-2">
              {navItems.map((item) => (
                <Link
                  className="rounded-[14px] border border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-3 text-[color:var(--ink)]"
                  href={item.href}
                  key={item.href}
                  onClick={closeMenu}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {utilityItems.length ? (
              <div className="space-y-3">
                <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
                  More
                </p>
                <div className="grid gap-2">
                  {utilityItems.map((item) => (
                    <Link
                      className="rounded-[14px] border border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-3 text-[color:var(--ink)]"
                      href={item.href}
                      key={item.href}
                      onClick={closeMenu}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="space-y-4 rounded-[14px] border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
              {featureFlags.localeSwitcher ? (
                <PreferenceToggle
                  cookieKey="locale"
                  options={[
                    { label: "EN", value: "en" },
                    { label: "AM", value: "am" },
                  ]}
                  trackClassName="bg-[color:var(--paper)]"
                  value={locale}
                />
              ) : null}
              {featureFlags.themeSwitcher ? <ThemeToggleButton theme={theme} /> : null}
            </div>

            <div className="mt-auto">
              <Button asChild className="w-full" variant="outline">
                <Link href="/login" onClick={closeMenu}>
                  {loginLabel}
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      ) : null}

      {featureFlags.search ? (
        <SearchOverlay
          initialQuery={initialSearchQuery}
          isOpen={isSearchOpen}
          locale={locale}
          onClose={handleCloseSearch}
          popularPosts={searchData.popularPosts}
          popularTags={searchData.popularTags}
        />
      ) : null}
    </>
  );
}
