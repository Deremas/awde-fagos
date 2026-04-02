import { Card } from "@/components/ui/card";

const manifestoSections = [
  {
    title: "What Awde Fagos is",
    body:
      "Awde Fagos is a multilingual editorial publication for essays, video discussions, and public reasoning. It is designed to read like a serious journal rather than a feed of disconnected widgets.",
  },
  {
    title: "Editorial principles",
    body:
      "Clarity matters more than volume. Revisions are preserved. Argument should remain readable. The interface should make ideas easier to follow, not compete with them.",
  },
  {
    title: "How publication works",
    body:
      "Drafts move through review, published pieces stay anchored to a revision, and later changes are handled deliberately. The workflow protects both the text and the public record around it.",
  },
  {
    title: "Contributors",
    body:
      "Contributors include editors, writers, researchers, and discussion partners working across science, philosophy, theology, ethics, and multilingual civic discourse.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="mx-auto max-w-[760px] space-y-4">
        <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          About
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,4.5vw,4.4rem)] leading-[0.95] tracking-[-0.05em] text-[color:var(--ink)]">
          A manifesto for serious editorial publishing.
        </h1>
        <p className="text-[1.02rem] leading-8 text-[color:var(--muted-ink)]">
          Awde Fagos is built around reading comfort, revision discipline, and multilingual public thought.
        </p>
      </section>

      <section className="mx-auto mt-10 grid max-w-[760px] gap-5">
        {manifestoSections.map((section) => (
          <Card className="p-6 sm:p-7" key={section.title}>
            <h2 className="font-[family-name:var(--font-display)] text-[1.8rem] leading-[1.02] text-[color:var(--ink)]">
              {section.title}
            </h2>
            <p className="mt-4 text-[1rem] leading-8 text-[color:var(--muted-ink)]">
              {section.body}
            </p>
          </Card>
        ))}
      </section>
    </div>
  );
}
