"use client";

import { Moon, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useTransition } from "react";

import type { FaviconPreference, ThemePreference } from "@/lib/types";
import { cn } from "@/lib/utils";

type Option = {
  value: string;
  label?: string;
  icon?: ReactNode;
  ariaLabel?: string;
};

export function PreferenceToggle({
  label,
  cookieKey,
  value,
  options,
  className,
  labelClassName,
  trackClassName,
  buttonClassName,
}: {
  label?: string;
  cookieKey: "locale" | "theme" | "favicon";
  value: string;
  options: Option[];
  className?: string;
  labelClassName?: string;
  trackClassName?: string;
  buttonClassName?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  async function updatePreference(nextValue: string) {
    await persistPreference(cookieKey, nextValue);

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {label ? (
        <span
          className={cn(
            "text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--muted-ink)]",
            labelClassName,
          )}
        >
          {label}
        </span>
      ) : null}
      <div
        className={cn(
          "flex rounded-full border border-[color:var(--line)] bg-[color:var(--panel)] p-1",
          trackClassName,
        )}
      >
        {options.map((option) => {
          const active = option.value === value;
          const accessibleLabel = option.ariaLabel ?? option.label ?? option.value;

          return (
            <button
              aria-label={accessibleLabel}
              aria-pressed={active}
              key={option.value}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition",
                active
                  ? "bg-[color:var(--accent)] text-white"
                  : "text-[color:var(--muted-ink)] hover:text-[color:var(--ink)]",
                buttonClassName,
              )}
              disabled={isPending}
              onClick={() => updatePreference(option.value)}
              title={accessibleLabel}
              type="button"
            >
              {option.icon ? <span aria-hidden="true">{option.icon}</span> : null}
              {option.label ? <span>{option.label}</span> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ThemeToggleButton({ theme }: { theme: ThemePreference }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const nextTheme = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? Sun : Moon;
  const label =
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  async function toggleTheme() {
    await persistPreference("theme", nextTheme);

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <button
      aria-label={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--line)] bg-[color:var(--paper-elevated)] text-[color:var(--ink)] shadow-sm transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent-strong)] disabled:pointer-events-none disabled:opacity-60"
      disabled={isPending}
      onClick={toggleTheme}
      title={label}
      type="button"
    >
      <Icon className="size-4" />
    </button>
  );
}

export function FaviconPreferenceToggle({
  value,
}: {
  value: FaviconPreference;
}) {
  return (
    <PreferenceToggle
      buttonClassName="min-w-[5.2rem] px-3 py-2"
      className="items-start"
      cookieKey="favicon"
      label="Favicon"
      options={[
        {
          ariaLabel: "Mark favicon",
          icon: <FaviconPreview variant="mark" />,
          label: "Mark",
          value: "mark",
        },
        {
          ariaLabel: "Orbit favicon",
          icon: <FaviconPreview variant="orbit" />,
          label: "Orbit",
          value: "orbit",
        },
        {
          ariaLabel: "Accent favicon",
          icon: <FaviconPreview variant="accent" />,
          label: "Accent",
          value: "accent",
        },
      ]}
      trackClassName="flex-wrap rounded-[1.25rem] bg-[color:var(--paper-elevated)] p-1.5"
      value={value}
    />
  );
}

async function persistPreference(
  cookieKey: "locale" | "theme" | "favicon",
  nextValue: string,
) {
  await fetch("/api/preferences", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({ [cookieKey]: nextValue }),
  });
}

function FaviconPreview({ variant }: { variant: FaviconPreference }) {
  if (variant === "orbit") {
    return (
      <svg
        aria-hidden="true"
        className="size-4"
        viewBox="0 0 16 16"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect fill="#F7F2E8" height="16" rx="4" width="16" />
        <circle cx="8" cy="8" fill="none" r="4.4" stroke="#231D18" strokeOpacity=".2" />
        <path d="M2.5 10.2C4.2 9.9 5.9 9.1 8 8C10.1 6.9 11.9 5.8 13.5 5.5" stroke="#6F7B5E" strokeLinecap="round" strokeWidth="1" />
        <circle cx="8" cy="8" fill="#BB6541" r="1.3" />
      </svg>
    );
  }

  if (variant === "accent") {
    return (
      <svg
        aria-hidden="true"
        className="size-4"
        viewBox="0 0 16 16"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect fill="#BB6541" height="16" rx="4" width="16" />
        <circle cx="6" cy="6" fill="#F7F2E8" r="3.2" />
        <path d="M5 11.5C6.4 9.7 8.1 8.7 11.3 6.8" stroke="#231D18" strokeLinecap="round" strokeWidth="1.1" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="size-4"
      viewBox="0 0 16 16"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect fill="#231D18" height="16" rx="4" width="16" />
      <circle cx="6.7" cy="8" fill="#F7F2E8" r="3.5" />
      <circle cx="10.7" cy="10.4" fill="#BB6541" r="1.8" />
    </svg>
  );
}
