import { Check } from "lucide-react";

import { FeatureUnavailable } from "@/components/site/feature-unavailable";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPublicSiteSettings } from "@/server/data/repository";

const benefits = [
  "Supporter badge",
  "Member-only essays",
  "Early access discussions",
];

export default async function MembershipPage() {
  const siteSettings = await getPublicSiteSettings();

  if (!siteSettings.featureFlags.membership) {
    return (
      <FeatureUnavailable
        actionHref="/posts"
        actionLabel="Browse public posts"
        title="Membership is not active right now"
        description="The membership surface is currently switched off. Public reading stays available while member-only access is paused."
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="mx-auto max-w-[760px] space-y-4">
        <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Membership
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,4.5vw,4.2rem)] leading-[0.95] tracking-[-0.05em] text-[color:var(--ink)]">
          Support the publication.
        </h1>
        <p className="text-[1.02rem] leading-8 text-[color:var(--muted-ink)]">
          Members help sustain writing and discussions while future supporter benefits are being prepared.
        </p>
      </section>

      <section className="mx-auto mt-10 max-w-[760px]">
        <Card className="p-6 sm:p-8">
          <p className="text-[1rem] leading-8 text-[color:var(--muted-ink)]">
            Membership is meant to support the editorial work directly, not turn the publication into a marketing funnel.
          </p>

          <div className="mt-8 grid gap-4">
            {benefits.map((benefit) => (
              <div className="flex items-start gap-3" key={benefit}>
                <div className="mt-1 rounded-full bg-[color:var(--panel-strong)] p-2 text-[color:var(--accent)]">
                  <Check className="size-4" />
                </div>
                <p className="text-[1rem] leading-8 text-[color:var(--ink)]">{benefit}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Button type="button">Become supporter</Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
