"use client";

import { useState } from "react";
import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setNotice(null);

    const [firstName, ...rest] = name.trim().split(/\s+/).filter(Boolean);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          firstName: firstName ?? "",
          lastName: rest.join(" "),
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

      setName("");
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
    <form className="grid gap-5" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label className="text-sm font-medium text-[color:var(--ink)]" htmlFor="contact-name">
          Name
        </label>
        <Input
          id="contact-name"
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
          required
          value={name}
        />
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
        <p className="rounded-[14px] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-sm leading-6 text-[color:var(--muted-ink)]">
          {notice}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-6 text-[color:var(--muted-ink)]">
          Messages are stored for follow-up by the editorial desk.
        </p>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Sending..." : "Submit"}
          <Send className="size-4" />
        </Button>
      </div>
    </form>
  );
}
