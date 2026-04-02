import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function FeatureUnavailable({
  eyebrow = "Feature unavailable",
  title,
  description,
  actionHref = "/",
  actionLabel = "Back to home",
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12 lg:px-10">
      <Card className="p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(2rem,3vw,3rem)] leading-[1.04] text-[color:var(--ink)]">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[color:var(--muted-ink)]">
          {description}
        </p>
        <div className="mt-6">
          <Button asChild>
            <Link href={actionHref}>{actionLabel}</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
