import { Card } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-12 lg:px-10">
      <div className="mb-8 max-w-3xl space-y-3">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          About
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[color:var(--ink)]">
          A serious editorial home for multilingual public reasoning
        </h1>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-[color:var(--ink)]">
            Product direction
          </h2>
          <p className="mt-4 text-sm leading-7 text-[color:var(--muted-ink)]">
            Awde Fagos is designed as an editorial platform, not a disposable
            posting tool. It centers Amharic first while keeping English as a
            fully viable publishing and interface language.
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-[color:var(--ink)]">
            Non-negotiables
          </h2>
          <ul className="mt-4 space-y-2 text-sm leading-7 text-[color:var(--muted-ink)]">
            <li>Published posts are revision-based.</li>
            <li>Draft creation is approval-gated.</li>
            <li>Editors review before public release.</li>
            <li>Comments stay readable even when moderated.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
