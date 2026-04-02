import Link from "next/link";

import { AdminWorkspaceHeader } from "@/components/admin/admin-ui";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDashboardMetrics, scopeAdminSnapshot } from "@/lib/admin";
import { auth, getCurrentSession } from "@/lib/auth";
import { getAdminActor } from "@/server/admin/access";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  const actor = await getAdminActor();
  const snapshot = scopeAdminSnapshot(await getAdminSnapshot(), actor);
  const metrics = getDashboardMetrics(snapshot);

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

  if (auth && session?.user && !actor) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 lg:px-10">
        <Card className="p-8">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Admin access
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl text-[color:var(--ink)]">
            This account does not have workspace access
          </h1>
          <p className="mt-4 text-sm leading-7 text-[color:var(--muted-ink)]">
            The editorial workspace is limited to author, editor, admin, or approved draft-creator
            accounts. Sign in with an elevated account or return to the public site.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/">Back to site</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/profile">Open profile</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="space-y-6">
        <AdminWorkspaceHeader
          isPreviewMode={!auth}
          pendingDraftRequests={metrics.pendingDraftRequests}
          pendingEditRequests={metrics.pendingEditRequests}
          pendingReview={metrics.pendingReview}
          sessionEmail={session?.user?.email}
          totalPosts={metrics.totalPosts}
        />
        <div className="grid gap-6 lg:grid-cols-[17.5rem_minmax(0,1fr)]">
          <AdminSidebar
            canCreateDraft={actor?.canCreateDraft}
            counts={{
              "/admin/posts": metrics.totalPosts,
              "/admin/review": metrics.pendingReview,
              "/admin/draft-requests": metrics.pendingDraftRequests,
              "/admin/edit-requests": metrics.pendingEditRequests,
            }}
            featureFlags={snapshot.settings.featureFlags}
            role={actor?.role}
          />
          <div className="space-y-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
