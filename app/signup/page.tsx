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

type SignupPageProps = {
  searchParams?: Promise<{
    intent?: string;
    next?: string;
    reaction?: string;
  }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const resolvedSearchParams = await searchParams;
  const intent = isPostAuthIntent(resolvedSearchParams?.intent)
    ? resolvedSearchParams.intent
    : undefined;
  const next = sanitizeNextPath(resolvedSearchParams?.next);
  const reaction = isReactionType(resolvedSearchParams?.reaction)
    ? resolvedSearchParams.reaction
    : undefined;
  const loginHref = buildAuthHref("/login", {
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
              {intent === "comment"
                ? "Create an account to write and join the discussion on this post."
                : reaction
                  ? `Create an account, then log in to return and apply your ${reaction.toLowerCase()} reaction.`
                  : "Create an account to react to posts with like, love, insightful, or disagree."}
            </div>
          ) : null}
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Signup rules
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-7 text-[color:var(--muted-ink)]">
            <li>Everyone begins as a `USER`.</li>
            <li>Commenting and reactions open after registration.</li>
            <li>Draft creation still requires approval.</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href={loginHref}>Login instead</Link>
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
            loginHref={loginHref}
            mode="signup"
            next={next}
            reaction={reaction}
            signupHref={buildAuthHref("/signup", { intent, next, reaction })}
          />
        </Card>
      </div>
    </div>
  );
}
