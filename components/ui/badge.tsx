import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border text-[color:var(--muted-ink)]",
  {
    variants: {
      variant: {
        default:
          "border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-2.5 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.22em]",
        tag:
          "border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-2.5 py-1 text-[0.72rem] font-medium tracking-[0.01em]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}
