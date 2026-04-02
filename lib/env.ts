import type { LocaleCode, ThemePreference } from "@/lib/types";

export const env = {
  databaseUrl: process.env.DATABASE_URL,
  directUrl: process.env.DIRECT_URL,
  databaseSslRejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== "false",
  betterAuthSecret: process.env.BETTER_AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  betterAuthUrl:
    process.env.BETTER_AUTH_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXTAUTH_URL ??
    "http://localhost:3000",
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY,
  featureOverrides:
    process.env.AWDE_FEATURE_OVERRIDES ??
    process.env.FEATURE_OVERRIDES ??
    process.env.NEXT_PUBLIC_FEATURE_OVERRIDES,
  defaultLocale: "am" as LocaleCode,
  defaultTheme: "light" as ThemePreference,
};

export const flags = {
  hasDatabase: Boolean(env.databaseUrl),
  hasBetterAuth: Boolean(env.databaseUrl && env.betterAuthSecret),
  hasGoogleOAuth: Boolean(env.googleClientId && env.googleClientSecret),
  hasSupabase: Boolean(env.supabaseUrl && env.supabaseAnonKey),
};
