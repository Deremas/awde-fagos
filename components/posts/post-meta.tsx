import { CalendarDays, Clock3, type LucideIcon, PenSquare, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatEditorialDate } from "@/lib/ethiopian-calendar";
import {
  formatPostConsumption,
  formatPostPublishedEditorial,
  formatPostViews,
} from "@/lib/post-metrics";
import type { LocaleCode, PostRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PostMeta({
  locale,
  post,
}: {
  locale: LocaleCode;
  post: PostRecord;
}) {
  const publishedAt = post.publishedAt ?? post.publishAt ?? post.currentRevision.createdAt;
  const date = formatEditorialDate(publishedAt, locale);

  return (
    <Card className="p-6 sm:p-7">
      <div className="flex flex-wrap gap-2">
        <Badge>{post.type}</Badge>
        <Badge>{post.locale.toUpperCase()}</Badge>
        <Badge>{post.visibility.replace("_", " ")}</Badge>
      </div>

      <div className="mt-6 grid gap-3 text-sm text-[color:var(--muted-ink)]">
        <MetaRow
          icon={CalendarDays}
          label="Published"
          primary={formatPostPublishedEditorial(post, locale)}
          secondary={date.secondary}
        />
        <MetaRow
          icon={PenSquare}
          label="Author"
          primary={post.author.name}
          primaryClassName="truncate whitespace-nowrap"
          secondary={post.author.bio}
        />
        <MetaRow
          icon={Sparkles}
          label="Reading profile"
          primary={`${formatPostConsumption(post, locale)} · ${formatPostViews(post, locale)}`}
          secondary={
            post.currentRevision.subtitle ??
            "Structured metadata and editorial framing stay attached to the published piece."
          }
        />
        <MetaRow
          icon={Clock3}
          label="Revision note"
          primary={locale === "am" ? "የታተመ እትም ተያይዞ ይቆያል" : "Public revision stays anchored"}
          secondary={
            locale === "am"
              ? "ከዚህ በኋላ የሚደረጉ ለውጦች በአርታኢ ሂደት ብቻ ይተካሉ።"
              : "Later changes move through the edit-request workflow before replacing the live version."
          }
        />
      </div>
    </Card>
  );
}

function MetaRow({
  icon: Icon,
  label,
  primary,
  secondary,
  primaryClassName,
}: {
  icon: LucideIcon;
  label: string;
  primary: string;
  secondary?: string;
  primaryClassName?: string;
}) {
  return (
    <div className="rounded-[1.35rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] p-4">
      <div className="flex items-center gap-2 text-[color:var(--muted-ink)]">
        <Icon className="size-4" />
        <p className="text-[0.68rem] uppercase tracking-[0.2em]">{label}</p>
      </div>
      <p className={cn("mt-3 font-medium leading-6 text-[color:var(--ink)]", primaryClassName)}>
        {primary}
      </p>
      {secondary ? (
        <p className="mt-1 text-sm leading-7 text-[color:var(--muted-ink)]">{secondary}</p>
      ) : null}
    </div>
  );
}
