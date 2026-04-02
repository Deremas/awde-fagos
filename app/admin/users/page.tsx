import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck, UserCog, UserRoundCheck, Users } from "lucide-react";

import { getAdminActor } from "@/server/admin/access";
import { auth } from "@/lib/auth";
import {
  buildFilterHref,
  getSingleSearchParam,
  getUserSummary,
} from "@/lib/admin";
import { Button } from "@/components/ui/button";
import {
  AdminFilterBar,
  AdminPageHeader,
  AdminPanel,
  LocaleBadge,
  RoleBadge,
} from "@/components/admin/admin-ui";
import { getAdminSnapshot } from "@/server/data/repository";

type PageProps = {
  searchParams?: Promise<{
    role?: string | string[];
  }>;
};

export default async function UsersPage({ searchParams }: PageProps) {
  const snapshot = await getAdminSnapshot();
  const actor = await getAdminActor();
  const currentRole = getSingleSearchParam((await searchParams)?.role);
  const users = snapshot.users.filter((user) => !currentRole || user.role === currentRole);
  const roleCounts = {
    USER: snapshot.users.filter((user) => user.role === "USER").length,
    MEMBER: snapshot.users.filter((user) => user.role === "MEMBER").length,
    AUTHOR: snapshot.users.filter((user) => user.role === "AUTHOR").length,
    EDITOR: snapshot.users.filter((user) => user.role === "EDITOR").length,
    ADMIN: snapshot.users.filter((user) => user.role === "ADMIN").length,
  };

  if (auth && actor && actor.role !== "ADMIN") {
    redirect("/admin");
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/settings">Open settings</Link>
          </Button>
        }
        description="User management must keep roles, draft access, membership state, permissions, and public role-badge behavior visible in one place."
        eyebrow="Users"
        title="Roles, authoring access, membership, and public identity settings"
      />

      <AdminPanel
        description="Role filters keep the user list readable when you want to focus on readers, members, authors, editors, or admins."
        eyebrow="Filter"
        title="Role lanes"
      >
        <AdminFilterBar
          label="Role"
          options={[
            {
              href: buildFilterHref("/admin/users", { role: currentRole }, "role"),
              label: "All",
              active: !currentRole,
              count: snapshot.users.length,
            },
            {
              href: buildFilterHref("/admin/users", { role: currentRole }, "role", "USER"),
              label: "Users",
              active: currentRole === "USER",
              count: roleCounts.USER,
            },
            {
              href: buildFilterHref("/admin/users", { role: currentRole }, "role", "MEMBER"),
              label: "Members",
              active: currentRole === "MEMBER",
              count: roleCounts.MEMBER,
            },
            {
              href: buildFilterHref("/admin/users", { role: currentRole }, "role", "AUTHOR"),
              label: "Authors",
              active: currentRole === "AUTHOR",
              count: roleCounts.AUTHOR,
            },
            {
              href: buildFilterHref("/admin/users", { role: currentRole }, "role", "EDITOR"),
              label: "Editors",
              active: currentRole === "EDITOR",
              count: roleCounts.EDITOR,
            },
            {
              href: buildFilterHref("/admin/users", { role: currentRole }, "role", "ADMIN"),
              label: "Admins",
              active: currentRole === "ADMIN",
              count: roleCounts.ADMIN,
            },
          ]}
        />
      </AdminPanel>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <AdminPanel
          description="Open user detail pages to inspect authored posts, requests, comments, and role-driven capabilities."
          eyebrow="People"
          title="User list"
        >
          <div className="space-y-4">
            {users.map((user) => {
              const summary = getUserSummary(snapshot, user.id);

              return (
                <div
                  className="rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                  key={user.id}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap gap-2">
                        <RoleBadge role={user.role} />
                        <LocaleBadge locale={user.preferredLocale} />
                        {user.isMember ? (
                          <span className="inline-flex items-center rounded-full border border-cyan-200 bg-cyan-100 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-cyan-900">
                            Member active
                          </span>
                        ) : null}
                        {user.canCreateDraft ? (
                          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-emerald-900">
                            Draft access
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-3 font-semibold text-[color:var(--ink)]">{user.name}</p>
                      <p className="mt-1 text-sm text-[color:var(--muted-ink)]">{user.email}</p>
                      <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">
                        {user.bio}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/admin/users/${user.id}`}>User details</Link>
                    </Button>
                  </div>
                  <div className="mt-4 grid gap-3 border-t border-[color:var(--line)] pt-4 sm:grid-cols-4">
                    <UserMeta label="Posts" value={summary.authoredPosts.length} />
                    <UserMeta label="Comments" value={summary.comments.length} />
                    <UserMeta label="Draft requests" value={summary.draftRequests.length} />
                    <UserMeta label="Edit requests" value={summary.editRequests.length} />
                  </div>
                </div>
              );
            })}
          </div>
        </AdminPanel>

        <div className="space-y-6">
          <AdminPanel
            description="These cards summarize how access is distributed today."
            eyebrow="Summary"
            title="Role distribution"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <SummaryCard icon={Users} label="Users" value={roleCounts.USER} />
              <SummaryCard icon={UserRoundCheck} label="Members" value={roleCounts.MEMBER} />
              <SummaryCard icon={UserCog} label="Authors" value={roleCounts.AUTHOR} />
              <SummaryCard icon={ShieldCheck} label="Editors + Admins" value={roleCounts.EDITOR + roleCounts.ADMIN} />
            </div>
          </AdminPanel>

          <AdminPanel
            description="This is the minimum management context the admin side should keep visible."
            eyebrow="User policy"
            title="What staff should control"
          >
            <ul className="space-y-3 text-sm leading-7 text-[color:var(--muted-ink)]">
              <li>Role assignment must stay explicit and separate from single-purpose permissions when that keeps risk lower.</li>
              <li>`canCreateDraft` should be reversible so contributor access can be granted without permanent elevation.</li>
              <li>`showRoleBadge` controls public identity signaling on comments and should remain a deliberate choice.</li>
              <li>Membership state should be visible even before member-only access is fully launched.</li>
            </ul>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

function UserMeta({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[1.25rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-3 py-2">
      <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
        {label}
      </p>
      <p className="mt-2 text-xl font-semibold text-[color:var(--ink)]">{value}</p>
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-[color:var(--panel)] p-2 text-[color:var(--accent-strong)]">
          <Icon className="size-4" />
        </div>
        <p className="font-semibold text-[color:var(--ink)]">{label}</p>
      </div>
      <p className="mt-3 text-2xl font-semibold text-[color:var(--ink)]">{value}</p>
    </div>
  );
}
