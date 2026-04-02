import { redirect } from "next/navigation";

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const q = (Array.isArray(params.q) ? params.q[0] : params.q)?.trim();
  const nextQuery = q ? `?search=1&q=${encodeURIComponent(q)}` : "?search=1";

  redirect(`/${nextQuery}`);
}
