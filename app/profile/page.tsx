import { cookies } from "next/headers";

import { FaviconPreferenceToggle } from "@/components/site/preference-toggle";
import { Card } from "@/components/ui/card";
import { getCurrentSession } from "@/lib/auth";
import { resolveFaviconPreference } from "@/lib/favicon";

export default async function ProfilePage() {
  const session = await getCurrentSession();
  const cookieStore = await cookies();
  const favicon = resolveFaviconPreference(cookieStore.get("awde-favicon")?.value);

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 lg:px-10">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.9fr)]">
        <Card className="p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Profile
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl text-[color:var(--ink)]">
            Session-aware user profile
          </h1>
          <p className="mt-4 text-sm leading-7 text-[color:var(--muted-ink)]">
            {session?.user
              ? `Signed in as ${session.user.name ?? session.user.email}.`
              : "No active session detected. Once Better Auth is live with your database, this page can expose role, draft permissions, membership state, and recent activity."}
          </p>
        </Card>

        <Card className="p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
            Browser preference
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl text-[color:var(--ink)]">
            Choose your favicon
          </h2>
          <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">
            Pick the tab icon you want to see in this browser. The choice is saved
            as a preference and follows your browser on future visits.
          </p>
          <div className="mt-5 rounded-[1.45rem] border border-[color:var(--line)] bg-[color:var(--paper-elevated)] p-4">
            <FaviconPreferenceToggle value={favicon} />
          </div>
        </Card>
      </div>
    </div>
  );
}
