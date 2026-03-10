"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";
import {
  buildAuthHref,
  type PostAuthIntent,
  type PendingPostIntent,
  writePendingPostIntent,
} from "@/lib/post-auth-intent";
import type { ReactionType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const reactionLabels: Record<ReactionType, string> = {
  DISAGREE: "Disagree",
  INSIGHTFUL: "Insightful",
  LIKE: "Like",
  LOVE: "Love",
};

export function EmailAuthForm({
  authEnabled,
  googleEnabled,
  intent,
  loginHref,
  mode,
  next,
  reaction,
  signupHref,
}: {
  authEnabled: boolean;
  googleEnabled: boolean;
  intent?: PostAuthIntent;
  loginHref: string;
  mode: "login" | "signup";
  next: string;
  reaction?: ReactionType;
  signupHref: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!intent) {
      return;
    }

    const pendingIntent: PendingPostIntent = {
      createdAt: Date.now(),
      intent,
      next,
      ...(reaction ? { reaction } : {}),
    };

    writePendingPostIntent(pendingIntent);
  }, [intent, next, reaction]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!authEnabled) {
      setErrorMessage("Authentication is not configured yet in this environment.");
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        const response = await authClient.signIn.email({
          callbackURL: next,
          email: email.trim(),
          password,
        });

        if (response.error) {
          setErrorMessage(response.error.message ?? "Unable to sign in with those details.");
          return;
        }

        window.location.assign(next);
        return;
      }

      const response = await authClient.signUp.email({
        callbackURL: next,
        email: email.trim(),
        name: name.trim(),
        password,
      });

      if (response.error) {
        setErrorMessage(response.error.message ?? "Unable to create that account.");
        return;
      }

      setSuccessMessage(
        intent === "reaction" && reaction
          ? `Account created. Verify your email, then log in to return to the post and apply your ${reactionLabels[reaction].toLowerCase()} reaction.`
          : "Account created. Verify your email, then log in to continue.",
      );
      setName("");
      setEmail("");
      setPassword("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {mode === "signup" ? (
        <Input
          autoComplete="name"
          onChange={(event) => setName(event.target.value)}
          placeholder="Full name"
          required
          value={name}
        />
      ) : null}

      <Input
        autoComplete="email"
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Email"
        required
        type="email"
        value={email}
      />

      <Input
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        minLength={8}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Password"
        required
        type="password"
        value={password}
      />

      {errorMessage ? (
        <p className="rounded-[1.2rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 py-3 text-sm leading-6 text-[color:var(--accent-strong)]">
          {errorMessage}
        </p>
      ) : null}

      {successMessage ? (
        <div className="rounded-[1.2rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 py-3 text-sm leading-6 text-[color:var(--muted-ink)]">
          <p>{successMessage}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link href={loginHref}>Continue to login</Link>
            </Button>
            <Button asChild size="sm" variant="ghost">
              <Link href={next}>Back to post</Link>
            </Button>
          </div>
        </div>
      ) : null}

      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting
          ? mode === "login"
            ? "Signing in..."
            : "Creating account..."
          : mode === "login"
            ? "Login"
            : "Create account"}
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[color:var(--muted-ink)]">
        <p>{googleEnabled ? "Google OAuth is available." : "Email login is enabled."}</p>
        <Link
          className="font-medium text-[color:var(--accent-strong)]"
          href={mode === "login" ? signupHref : loginHref}
        >
          {mode === "login" ? "Need an account? Sign up" : "Already have an account? Login"}
        </Link>
      </div>
    </form>
  );
}
