"use client";

import { useState } from "react";
import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setNotice(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          message,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            error?: string;
            message?: string;
          }
        | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to send your message right now.");
      }

      setFirstName("");
      setLastName("");
      setEmail("");
      setMessage("");
      setNotice(payload?.message ?? "Your message has been sent to the editorial desk.");
    } catch (submissionError) {
      setNotice(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to send your message right now.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Write to us
        </p>
        <h2 className="font-[family-name:var(--font-display)] text-[clamp(1.85rem,2.4vw,2.7rem)] leading-[1.06] text-[color:var(--ink)]">
          Contact the editorial desk
        </h2>
        <p className="max-w-[34rem] text-sm leading-7 text-[color:var(--muted-ink)]">
          Send editorial questions, correction requests, collaboration notes, or
          membership inquiries. Messages submitted here are stored in the
          database for follow-up by the editorial desk.
        </p>
      </div>

      <form className="grid gap-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[color:var(--ink)]" htmlFor="contact-first-name">
              First Name
            </label>
            <Input
              id="contact-first-name"
              onChange={(event) => setFirstName(event.target.value)}
              placeholder="First name"
              required
              value={firstName}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-[color:var(--ink)]" htmlFor="contact-last-name">
              Last Name
            </label>
            <Input
              id="contact-last-name"
              onChange={(event) => setLastName(event.target.value)}
              placeholder="Last name"
              required
              value={lastName}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--ink)]" htmlFor="contact-email">
            Email
          </label>
          <Input
            id="contact-email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            required
            type="email"
            value={email}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--ink)]" htmlFor="contact-message">
            Message
          </label>
          <Textarea
            id="contact-message"
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Write your message here..."
            required
            value={message}
          />
        </div>

        {notice ? (
          <p className="rounded-[1.25rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 py-3 text-sm leading-6 text-[color:var(--muted-ink)]">
            {notice}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm leading-6 text-[color:var(--muted-ink)]">
            Messages are delivered to the editorial inbox and stored for follow-up.
          </p>
          <Button disabled={isSubmitting} type="submit">
            {isSubmitting ? "Sending..." : "Send message"}
            <Send className="size-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
