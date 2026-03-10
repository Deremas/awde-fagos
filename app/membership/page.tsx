import { Check } from "lucide-react";

import { Card } from "@/components/ui/card";

export default function MembershipPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-12 lg:px-10">
      <div className="mb-8 max-w-3xl space-y-3">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Membership
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[color:var(--ink)]">
          Architecture ready for member-only releases and supporter tiers
        </h1>
      </div>
      <Card className="p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            "Members-only visibility model already exists in the post domain.",
            "Membership status is kept separate from editorial role.",
            "Future tiers can unlock supporter notes, archives, and categories.",
            "The public site can stay elegant while access rules deepen later.",
          ].map((item) => (
            <div className="flex gap-3" key={item}>
              <Check className="mt-1 size-4 text-[color:var(--accent-strong)]" />
              <p className="text-sm leading-7 text-[color:var(--muted-ink)]">{item}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
