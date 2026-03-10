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
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <div className="mb-8 max-w-3xl space-y-3">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          Category
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[color:var(--ink)]">
          {data.category.name}
        </h1>
        <p className="text-lg leading-8 text-[color:var(--muted-ink)]">
          {data.category.description}
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        {data.posts.map((post) => (
          <PostCard key={post.id} locale={post.locale} post={post} />
        ))}
      </div>
    </div>
  );
}
