import { sanitizeRichContent } from "@/lib/content";

export function ContentRenderer({ html }: { html: string }) {
  return (
    <div
      className="prose-awde"
      dangerouslySetInnerHTML={{ __html: sanitizeRichContent(html) }}
    />
  );
}
