import * as React from "react";

import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "flex h-12 w-full rounded-full border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 text-[0.95rem] text-[color:var(--ink)] outline-none transition placeholder:text-[color:var(--muted-ink)] focus:border-[color:var(--accent)]",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
