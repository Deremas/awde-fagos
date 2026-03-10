import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16 lg:px-10">
      <Card className="p-8">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
          404
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl text-[color:var(--ink)]">
          The requested page is not in this editorial orbit.
        </h1>
        <Button asChild className="mt-6">
          <Link href="/">Return home</Link>
        </Button>
      </Card>
    </div>
  );
}
