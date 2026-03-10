import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpenText, Clock3, Mail, MessageSquareText } from "lucide-react";

import { ContactForm } from "@/components/contact/contact-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the Awde Fagos editorial desk for questions, corrections, or collaboration.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[88rem] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <section className="grid gap-8 xl:grid-cols-[minmax(0,0.9fr)_minmax(24rem,1.1fr)]">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.26em] text-[color:var(--muted-ink)]">
              Contact
            </p>
            <h1 className="max-w-[13ch] font-[family-name:var(--font-display)] text-[clamp(2.9rem,5vw,5rem)] leading-[0.94] tracking-[-0.045em] text-[color:var(--ink)]">
              Contact the editorial desk
            </h1>
            <p className="max-w-[40rem] text-[1rem] leading-8 text-[color:var(--muted-ink)]">
              Reach out for editorial questions, collaboration ideas, membership help,
              or correction notes. We keep the same calm publication tone here too:
              clear contact details, one direct form, and no clutter.
            </p>
          </div>

          <Card className="p-6 sm:p-7">
            <div className="grid gap-5">
              <InfoRow
                icon={Mail}
                label="Editorial email"
                value={siteConfig.contact.email}
                href={`mailto:${siteConfig.contact.email}`}
              />
              <InfoRow
                icon={Clock3}
                label="Response window"
                value={siteConfig.contact.responseWindow}
              />
              <InfoRow
                icon={MessageSquareText}
                label="Best for"
                value="Questions, corrections, collaborations, and membership requests"
              />
            </div>
          </Card>

          <Card className="p-6 sm:p-7">
            <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
              Quick paths
            </p>
            <div className="mt-4 grid gap-2">
              <QuickLink
                description="Read the latest essays, documents, and video conversations."
                href="/posts"
                label="Browse latest posts"
              />
              <QuickLink
                description="See how the publication approaches review, revisions, and public reasoning."
                href="/about"
                label="About the publication"
              />
              <QuickLink
                description="Membership questions often start here before a subscription step."
                href="/membership"
                label="Membership information"
              />
            </div>
          </Card>
        </div>

        <Card className="p-6 sm:p-7 lg:p-8">
          <ContactForm />
        </Card>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <ContactNote
          icon={BookOpenText}
          title="Editorial questions"
          text="Ask about submissions, published posts, citations, or how revisions are handled."
        />
        <ContactNote
          icon={MessageSquareText}
          title="Community matters"
          text="Use the contact page when discussion needs moderation help or account guidance."
        />
        <ContactNote
          icon={Mail}
          title="Direct and simple"
          text="Messages sent here are stored for the editorial team so follow-up does not depend on a local email app."
        />
      </section>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--paper-elevated)] text-[color:var(--accent)]">
        <Icon className="size-4" />
      </div>
      <div className="space-y-1">
        <p className="text-[0.68rem] uppercase tracking-[0.2em] text-[color:var(--muted-ink)]">
          {label}
        </p>
        <p className="text-base text-[color:var(--ink)]">{value}</p>
      </div>
    </div>
  );

  if (!href) {
    return content;
  }

  return (
    <Link className="transition hover:opacity-85" href={href}>
      {content}
    </Link>
  );
}

function QuickLink({
  description,
  href,
  label,
}: {
  description: string;
  href: string;
  label: string;
}) {
  return (
    <Link
      className="rounded-[1.2rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 py-3 transition hover:border-[color:var(--accent)]"
      href={href}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-medium text-[color:var(--ink)]">{label}</p>
        <ArrowRight className="size-4 text-[color:var(--accent-strong)]" />
      </div>
      <p className="mt-2 text-sm leading-6 text-[color:var(--muted-ink)]">{description}</p>
    </Link>
  );
}

function ContactNote({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
}) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2 text-[color:var(--ink)]">
        <Icon className="size-4 text-[color:var(--accent)]" />
        <p className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
          {title}
        </p>
      </div>
      <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">{text}</p>
    </Card>
  );
}
