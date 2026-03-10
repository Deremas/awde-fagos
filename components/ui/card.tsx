import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[1.9rem] border border-[color:var(--line)] bg-[color:var(--panel)] shadow-[0_18px_54px_rgba(29,23,18,0.06)]",
        className,
      )}
      {...props}
    />
  );
}
