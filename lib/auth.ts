import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { env, flags } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/site";

const googleProvider =
  flags.hasGoogleOAuth && env.googleClientId && env.googleClientSecret
    ? {
        google: {
          clientId: env.googleClientId,
          clientSecret: env.googleClientSecret,
        },
      }
    : {};

export const auth =
  flags.hasBetterAuth && prisma
    ? betterAuth({
        appName: siteConfig.name,
        baseURL: env.betterAuthUrl,
        basePath: "/api/auth",
        secret: env.betterAuthSecret!,
        database: prismaAdapter(prisma, {
          provider: "postgresql",
        }),
        emailAndPassword: {
          enabled: true,
          requireEmailVerification: true,
        },
        emailVerification: {
          sendOnSignUp: true,
          sendVerificationEmail: async ({ user, url }) => {
            console.info(`[auth] verification for ${user.email}: ${url}`);
          },
        },
        socialProviders: googleProvider,
        user: {
          additionalFields: {
            role: {
              type: "string",
              required: false,
              defaultValue: "USER",
              input: false,
            },
            canCreateDraft: {
              type: "boolean",
              required: false,
              defaultValue: false,
              input: false,
            },
            showRoleBadge: {
              type: "boolean",
              required: false,
              defaultValue: false,
              input: false,
            },
            preferredLocale: {
              type: "string",
              required: false,
              defaultValue: "am",
            },
            preferredTheme: {
              type: "string",
              required: false,
            },
            isMember: {
              type: "boolean",
              required: false,
              defaultValue: false,
              input: false,
            },
          },
        },
        plugins: [nextCookies()],
      })
    : null;

export async function getCurrentSession() {
  if (!auth) {
    return null;
  }

  const headerStore = await headers();

  return auth.api.getSession({
    headers: new Headers(headerStore),
  });
}
