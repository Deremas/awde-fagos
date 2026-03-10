import Link from "next/link";

import { auth } from "@/lib/auth";
import { flags } from "@/lib/env";
import {
  buildAuthHref,
  isPostAuthIntent,
  isReactionType,
  sanitizeNextPath,
} from "@/lib/post-auth-intent";
import { EmailAuthForm } from "@/components/auth/email-auth-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type LoginPageProps = {
  searchParams?: Promise<{
    intent?: string;
    next?: string;
    reaction?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolvedSearchParams = await searchParams;
  const intent = isPostAuthIntent(resolvedSearchParams?.intent)
    ? resolvedSearchParams.intent
    : undefined;
  const next = sanitizeNextPath(resolvedSearchParams?.next);
  const reaction = isReactionType(resolvedSearchParams?.reaction)
    ? resolvedSearchParams.reaction
    : undefined;
  const signupHref = buildAuthHref("/signup", {
    intent,
    next,
    reaction,
  });

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 lg:px-10">
      <div className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
        <Card className="p-6">
          {intent ? (
            <div className="mb-6 rounded-[1.35rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] p-4 text-sm leading-7 text-[color:var(--muted-ink)]">
              {intent === "reaction"
                ? `Log in to return to this post and apply your pending ${reaction?.toLowerCase() ?? "reaction"}.`
                : "Log in to return to this post and join the discussion."}
            </div>
          ) : null}
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Auth stack
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl text-[color:var(--ink)]">
            Login
          </h1>
          <p className="mt-4 text-sm leading-7 text-[color:var(--muted-ink)]">
            Better Auth is wired into `/api/auth/[...all]`. Email and password are
            enabled, while Google OAuth activates when the provider credentials are
            present.
          </p>
          <div className="mt-6 space-y-2 text-sm text-[color:var(--muted-ink)]">
            <p>Auth configured: {auth ? "Yes" : "No"}</p>
            <p>Google OAuth configured: {flags.hasGoogleOAuth ? "Yes" : "No"}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href={signupHref}>Create account</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href={next}>Back to post</Link>
            </Button>
          </div>
        </Card>
        <Card className="p-6">
          <EmailAuthForm
            authEnabled={Boolean(auth)}
            googleEnabled={flags.hasGoogleOAuth}
            intent={intent}
            loginHref={buildAuthHref("/login", { intent, next, reaction })}
            mode="login"
            next={next}
            reaction={reaction}
            signupHref={signupHref}
          />
        </Card>
      </div>
    </div>
  );
}
