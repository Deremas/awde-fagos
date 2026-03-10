import Link from "next/link";

import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { auth, getCurrentSession } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  if (auth && !session?.user) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 lg:px-10">
        <Card className="p-8">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Admin access
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl text-[color:var(--ink)]">
            Sign in to open the dashboard
          </h1>
          <p className="mt-4 text-sm leading-7 text-[color:var(--muted-ink)]">
            Better Auth is configured, so the admin shell now expects a live session.
          </p>
          <Button asChild className="mt-6">
            <Link href="/login">Go to login</Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
      <div className="mb-6 rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-5 py-4 text-sm text-[color:var(--muted-ink)]">
        {auth
          ? `Signed in session: ${session?.user?.email ?? "unknown"}`
          : "Auth is not fully configured yet, so the admin area is rendering in preview mode while the interface and workflow surface are built out."}
      </div>
      <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
        <AdminSidebar />
        <div>{children}</div>
      </div>
    </div>
  );
}
