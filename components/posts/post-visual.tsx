import { FileText, Image as ImageIcon, PlayCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { AttachmentRecord, PostRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

const POST_TYPE_LABELS: Record<PostRecord["type"], string> = {
  ARTICLE: "Article",
  VIDEO: "Video",
  DOCUMENT: "Document",
};

const POST_ACTION_LABELS: Record<PostRecord["type"], string> = {
  ARTICLE: "Read article",
  VIDEO: "Watch discussion",
  DOCUMENT: "Open document",
};

function getDocumentAttachment(post: PostRecord): AttachmentRecord | undefined {
  return (
    post.currentRevision.attachments.find((attachment) => attachment.type === "PDF") ??
    post.currentRevision.attachments[0]
  );
}

function getVideoThumbnail(youtubeId?: string) {
  return youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg` : undefined;
}

function getVisualSource(post: PostRecord) {
  return (
    post.currentRevision.coverImageUrl ??
    (post.type === "VIDEO" ? getVideoThumbnail(post.currentRevision.youtubeId) : undefined)
  );
}

function getVisualCaption(post: PostRecord) {
  const attachment = getDocumentAttachment(post);

  if (post.type === "DOCUMENT") {
    return attachment?.label ?? "Attached reading";
  }

  if (post.currentRevision.subtitle) {
    return post.currentRevision.subtitle;
  }

  if (post.currentRevision.excerpt) {
    return post.currentRevision.excerpt;
  }

  if (post.type === "VIDEO") {
    return "Editorial framing with embedded video and revisions.";
  }

  return "Published with revision history and public discussion.";
}

function getVisualEyebrow(post: PostRecord) {
  if (post.type === "DOCUMENT") {
    return "Document preview";
  }

  if (post.type === "VIDEO") {
    return "Video preview";
  }

  if (post.currentRevision.coverImageUrl) {
    return "Cover image";
  }

  return "Editorial preview";
}

export function getPostTypeLabel(type: PostRecord["type"]) {
  return POST_TYPE_LABELS[type];
}

export function getPostActionLabel(type: PostRecord["type"]) {
  return POST_ACTION_LABELS[type];
}

export function PostVisual({
  post,
  className,
  aspectClassName = "aspect-[16/10]",
}: {
  post: PostRecord;
  className?: string;
  aspectClassName?: string;
}) {
  const source = getVisualSource(post);
  const attachment = getDocumentAttachment(post);
  const caption = getVisualCaption(post);
  const eyebrow = getVisualEyebrow(post);
  const Icon =
    post.type === "VIDEO"
      ? PlayCircle
      : post.type === "DOCUMENT"
        ? FileText
        : post.currentRevision.coverImageUrl
          ? ImageIcon
          : FileText;

  return (
    <div
      className={cn(
        "group relative isolate overflow-hidden rounded-[1.7rem] border border-[color:var(--line)] bg-[color:var(--panel-strong)]",
        aspectClassName,
        className,
      )}
    >
      {source ? (
        <img
          alt={post.currentRevision.title}
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          src={source}
        />
      ) : null}

      {post.type === "DOCUMENT" && !source ? (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, color-mix(in srgb, var(--panel-strong) 92%, white 2%), color-mix(in srgb, var(--panel) 88%, black 3%))",
            }}
          />
          <div className="absolute inset-x-[18%] inset-y-[13%] rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] shadow-[0_20px_50px_rgba(39,35,31,0.12)]" />
          <div className="absolute inset-x-[12%] inset-y-[18%] rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--panel)]" />
          <div className="absolute left-[18%] top-[24%] h-2 w-[22%] rounded-full bg-[color:var(--accent)]/70" />
          <div className="absolute left-[18%] top-[32%] h-[1px] w-[52%] bg-[color:var(--line)]" />
          <div className="absolute left-[18%] top-[38%] h-[1px] w-[46%] bg-[color:var(--line)]" />
          <div className="absolute left-[18%] top-[44%] h-[1px] w-[56%] bg-[color:var(--line)]" />
        </>
      ) : null}

      {!source && post.type !== "DOCUMENT" ? (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 18% 22%, rgba(187, 101, 65, 0.22), transparent 0 20%), radial-gradient(circle at 80% 24%, rgba(106, 99, 88, 0.16), transparent 0 18%), linear-gradient(135deg, color-mix(in srgb, var(--panel-strong) 94%, white 2%), color-mix(in srgb, var(--panel) 90%, black 4%))",
            }}
          />
          <div className="absolute left-[14%] top-[18%] h-[34%] w-[28%] rounded-full border border-[color:var(--line)]" />
          <div className="absolute right-[12%] top-[30%] h-[28%] w-[24%] rounded-full border border-[color:var(--line)]" />
          <div className="absolute bottom-[18%] left-[18%] right-[16%] h-[1px] bg-[color:var(--line)]" />
        </>
      ) : null}

      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent" />

      <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
        <Badge className="border-transparent bg-[color:color-mix(in_srgb,var(--paper)_86%,transparent)] text-[color:var(--ink)] shadow-sm backdrop-blur-md">
          {getPostTypeLabel(post.type)}
        </Badge>
        {post.type === "VIDEO" ? (
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[color:var(--accent)] text-white shadow-lg">
            <PlayCircle className="size-4" />
          </span>
        ) : null}
      </div>

      <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
        <div className="max-w-[74%] rounded-[1.25rem] border border-white/10 px-4 py-3 text-[color:var(--ink)] [background:color-mix(in_srgb,var(--paper)_82%,transparent)] backdrop-blur-md">
          <p className="text-[0.62rem] uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">
            {eyebrow}
          </p>
          <p className="mt-1 text-sm leading-6">
            {post.type === "DOCUMENT" ? attachment?.label ?? caption : caption}
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 text-[color:var(--ink)] [background:color-mix(in_srgb,var(--paper)_78%,transparent)] backdrop-blur-md">
          <Icon className="size-4" />
        </div>
      </div>
    </div>
  );
}
