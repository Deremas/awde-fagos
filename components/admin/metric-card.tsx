import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

export function MetricCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone?: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            {label}
          </p>
          <p className="mt-3 text-3xl font-semibold text-[color:var(--ink)]">{value}</p>
        </div>
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl text-[color:var(--paper)]"
          style={{ background: tone ?? "var(--accent-strong)" }}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}
