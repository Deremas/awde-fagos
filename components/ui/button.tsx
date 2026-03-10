import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium tracking-[0.01em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        default:
          "bg-[color:var(--accent)] px-4 py-2.5 text-white shadow-[0_14px_34px_rgba(191,100,61,0.22)] hover:bg-[color:var(--accent-strong)]",
        outline:
          "border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 py-2.5 text-[color:var(--ink)] hover:border-[color:var(--accent)] hover:bg-[color:var(--panel)] hover:text-[color:var(--accent-strong)]",
        secondary:
          "bg-[color:var(--panel-strong)] px-4 py-2.5 text-[color:var(--ink)] hover:bg-[color:var(--paper-elevated)]",
        ghost:
          "px-3 py-2 text-[color:var(--muted-ink)] hover:bg-[color:var(--paper-elevated)] hover:text-[color:var(--ink)]",
      },
      size: {
        default: "h-11",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-5 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";

export { Button, buttonVariants };
