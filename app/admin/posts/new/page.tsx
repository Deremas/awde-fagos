import { RichEditor } from "@/components/admin/rich-editor";
import { Card } from "@/components/ui/card";

const initialContent = `
  <h2>Lead claim</h2>
  <p>State the argument clearly before opening the discussion.</p>
  <blockquote>Revision is not delay. It is how public trust is earned.</blockquote>
  <h3>Evidence</h3>
  <ul>
    <li>List the main observations.</li>
    <li>Add sources and quotations with context.</li>
  </ul>
  <pre><code class="language-text">Claim -&gt; Evidence -&gt; Counterpoint -&gt; Revision</code></pre>
`;

export default function NewPostPage() {
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          New draft
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl text-[color:var(--ink)]">
          Rich mixed-media editor
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-[color:var(--muted-ink)]">
          This editor is configured for headings, quotations, lists, code blocks,
          inline links, images, and YouTube embeds. The stored result is intended
          for `PostRevision.contentHtml` with extracted plain text for search.
        </p>
      </Card>
      <RichEditor initialContent={initialContent} />
    </div>
  );
}
