import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Abyssinica_SIL, Noto_Sans_Ethiopic } from "next/font/google";

import { FaviconSync } from "@/components/site/favicon-sync";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { resolveFaviconHref, resolveFaviconPreference } from "@/lib/favicon";
import { siteConfig } from "@/lib/site";
import type { LocaleCode, ThemePreference } from "@/lib/types";
import { absoluteUrl } from "@/lib/utils";
import { getPublicSiteSettings, getSearchOverlayData } from "@/server/data/repository";
import "./globals.css";

const bodyFont = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  variable: "--font-body",
  weight: ["400", "500", "700"],
});

const displayFont = Abyssinica_SIL({
  subsets: ["ethiopic"],
  variable: "--font-display",
  weight: "400",
});

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies();
  const favicon = resolveFaviconPreference(cookieStore.get("awde-favicon")?.value);
  const faviconHref = resolveFaviconHref(favicon);

  return {
    metadataBase: new URL(absoluteUrl()),
    title: {
      default: "Awde Fagos | ዐውደ ፋጎስ",
      template: "%s | Awde Fagos",
    },
    description: siteConfig.description,
    openGraph: {
      title: "Awde Fagos",
      description: siteConfig.description,
      url: absoluteUrl(),
      siteName: "Awde Fagos",
      images: ["/awde_fagos_logo.jpg"],
    },
    icons: {
      icon: [{ type: "image/svg+xml", url: faviconHref }],
      shortcut: [faviconHref],
    },
  };
}

function resolveLocale(value?: string): LocaleCode {
  return value === "en" ? "en" : "am";
}

function resolveTheme(value?: string): ThemePreference {
  return value === "dark" ? "dark" : "light";
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const siteSettings = await getPublicSiteSettings();
  const searchData = siteSettings.featureFlags.search
    ? await getSearchOverlayData()
    : {
        popularPosts: [],
        popularTags: [],
      };
  const locale = resolveLocale(cookieStore.get("awde-locale")?.value);
  const theme = resolveTheme(cookieStore.get("awde-theme")?.value);
  const favicon = resolveFaviconPreference(cookieStore.get("awde-favicon")?.value);

  return (
    <html
      className={theme === "dark" ? "dark" : undefined}
      lang={locale}
      suppressHydrationWarning
    >
      <body className={`${bodyFont.variable} ${displayFont.variable} antialiased`}>
        <FaviconSync href={resolveFaviconHref(favicon)} />
        <div className="flex min-h-screen flex-col">
          <SiteHeader
            featureFlags={siteSettings.featureFlags}
            locale={locale}
            searchData={searchData}
            theme={theme}
          />
          <main className="flex-1">{children}</main>
          <SiteFooter featureFlags={siteSettings.featureFlags} locale={locale} />
        </div>
      </body>
    </html>
  );
}
