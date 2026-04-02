import { notFound } from "next/navigation";

import { PostCard } from "@/components/posts/post-card";
import { getCategoryBySlug } from "@/server/data/repository";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getCategoryBySlug(slug);

  if (!data) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-[760px] space-y-4">
        <p className="text-[0.72rem] uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Category
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.4rem,4vw,4rem)] leading-[0.96] tracking-[-0.04em] text-[color:var(--ink)]">
          {data.category.name}
        </h1>
        <p className="text-[1.02rem] leading-8 text-[color:var(--muted-ink)]">
          {data.category.description}
        </p>
      </div>
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {data.posts.map((post) => (
          <PostCard key={post.id} locale={post.locale} post={post} />
        ))}
      </div>
    </div>
  );
}
