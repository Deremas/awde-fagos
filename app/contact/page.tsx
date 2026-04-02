import type { Metadata } from "next";
import Link from "next/link";

import { ContactForm } from "@/components/contact/contact-form";
import { FeatureUnavailable } from "@/components/site/feature-unavailable";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/lib/site";
import { getPublicSiteSettings } from "@/server/data/repository";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the Awde Fagos editorial desk for questions, corrections, or collaboration.",
};

export default async function ContactPage() {
  const siteSettings = await getPublicSiteSettings();

  if (!siteSettings.featureFlags.contact) {
    return (
      <FeatureUnavailable
        eyebrow="Contact paused"
        actionHref="/about"
        actionLabel="Read about the publication"
        title="The contact desk is currently turned off"
        description={`Direct submissions through the site are paused right now. You can still reach the editorial desk at ${siteConfig.contact.email}.`}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="mx-auto max-w-[760px] space-y-4">
        <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Contact
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,4.5vw,4.2rem)] leading-[0.95] tracking-[-0.05em] text-[color:var(--ink)]">
          Contact the editorial desk.
        </h1>
        <p className="text-[1.02rem] leading-8 text-[color:var(--muted-ink)]">
          Reach the publication directly for questions, corrections, and collaboration.
        </p>
      </section>

      <section className="mx-auto mt-10 grid max-w-[760px] gap-5">
        <Card className="p-6 sm:p-7">
          <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Editorial email
          </p>
          <Link className="mt-3 inline-flex text-[1.1rem] text-[color:var(--accent)]" href={`mailto:${siteConfig.contact.email}`}>
            {siteConfig.contact.email}
          </Link>
        </Card>

        <Card className="p-6 sm:p-7">
          <ContactForm />
        </Card>
      </section>
    </div>
  );
}
