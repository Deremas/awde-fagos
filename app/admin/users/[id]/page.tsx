import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { MessageSquareMore, PenSquare, Shield, UserCog } from "lucide-react";

import { updateUserGovernanceAction } from "@/server/actions/admin";
import { getAdminActor } from "@/server/admin/access";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AdminActionList,
  AdminInlineNotice,
  AdminPageHeader,
  AdminPanel,
  AdminTimeline,
  LocaleBadge,
  PermissionBadge,
  RoleBadge,
} from "@/components/admin/admin-ui";
import {
  formatAdminDate,
  getAuditActionLabel,
  getUserCapabilityNotes,
  getUserSummary,
} from "@/lib/admin";
import { getRolePermissions } from "@/lib/permissions";
import { getAdminSnapshot } from "@/server/data/repository";

const selectClassName =
  "flex h-12 w-full rounded-full border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 text-[0.95rem] text-[color:var(--ink)] outline-none transition focus:border-[color:var(--accent)]";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams?: Promise<{
    action?: string | string[];
  }>;
};

export default async function AdminUserDetailsPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const snapshot = await getAdminSnapshot();
  const actor = await getAdminActor();
  const action = Array.isArray((await searchParams)?.action)
    ? (await searchParams)?.action?.[0]
    : (await searchParams)?.action;
  const user = snapshot.users.find((entry) => entry.id === id);

  if (!user) {
    notFound();
  }

  if (auth && actor && actor.role !== "ADMIN") {
    redirect("/admin");
  }

  const summary = getUserSummary(snapshot, user.id);
  const permissions = getRolePermissions(user.role);
  const capabilityNotes = getUserCapabilityNotes(user, snapshot);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <>
            <Button asChild>
              <Link href="/admin/users">Back to users</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/posts">Posts inventory</Link>
            </Button>
          </>
        }
        badges={
          <>
            <RoleBadge role={user.role} />
            <LocaleBadge locale={user.preferredLocale} />
            {user.canCreateDraft ? (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-emerald-900">
                Draft access
              </span>
            ) : null}
            {user.isMember ? (
              <span className="inline-flex items-center rounded-full border border-cyan-200 bg-cyan-100 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-cyan-900">
                Active member
              </span>
            ) : null}
          </>
        }
        description="This detail page keeps user role, permissions, writing access, community activity, and authored content in one place so staff can manage people without guessing their system footprint."
        eyebrow="User detail"
        title={user.name}
      />

      {action === "saved" ? (
        <AdminInlineNotice tone="success">
          User governance changes were saved and corresponding audit entries were written where policy values changed.
        </AdminInlineNotice>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.98fr)_minmax(0,1.02fr)]">
        <AdminPanel
          description="Role, authoring access, public badge behavior, and profile defaults can all be updated here."
          eyebrow="Governance"
          title="Manage account access"
        >
          {actor?.role === "ADMIN" ? (
            <form action={updateUserGovernanceAction} className="space-y-5">
              <input name="returnTo" type="hidden" value={`/admin/users/${user.id}`} />
              <input name="userId" type="hidden" value={user.id} />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField hint="Controls which admin capabilities derive from the base role." label="Role">
                  <select className={selectClassName} defaultValue={user.role} name="role">
                    <option value="USER">User</option>
                    <option value="MEMBER">Member</option>
                    <option value="AUTHOR">Author</option>
                    <option value="EDITOR">Editor</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </FormField>
                <FormField
                  hint="Used for UI defaults and editorial language context."
                  label="Preferred locale"
                >
                  <select className={selectClassName} defaultValue={user.preferredLocale} name="preferredLocale">
                    <option value="am">Amharic</option>
                    <option value="en">English</option>
                  </select>
                </FormField>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  hint="Theme preference is still separate from cookie-level overrides."
                  label="Preferred theme"
                >
                  <select className={selectClassName} defaultValue={user.preferredTheme} name="preferredTheme">
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </FormField>
                <div className="grid gap-3">
                  <ToggleField
                    defaultChecked={user.canCreateDraft}
                    hint="Grant authoring access without necessarily changing the role."
                    label="Can create drafts"
                    name="canCreateDraft"
                  />
                  <ToggleField
                    defaultChecked={user.showRoleBadge}
                    hint="Expose or hide this role beside public comments."
                    label="Show role badge"
                    name="showRoleBadge"
                  />
                  <ToggleField
                    defaultChecked={user.isMember}
                    hint="Tracks future membership access and supporter state."
                    label="Active member"
                    name="isMember"
                  />
                </div>
              </div>
              <FormField hint="Public-facing contributor summary shown in profile and author contexts." label="Bio">
                <Textarea defaultValue={user.bio} name="bio" />
              </FormField>
              <div className="flex flex-wrap gap-3">
                <Button type="submit">Save governance</Button>
                <Button asChild type="button" variant="outline">
                  <Link href="/admin/users">Back to user list</Link>
                </Button>
              </div>
            </form>
          ) : (
            <AdminInlineNotice>
              Live user governance requires an admin session. In preview mode this page stays read-only
              but still shows the full management surface.
            </AdminInlineNotice>
          )}
        </AdminPanel>

        <AdminPanel
          description="Role-driven abilities should stay explicit and separated from narrative assumptions."
          eyebrow="Capabilities"
          title="Permissions and notes"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {permissions.length ? (
                permissions.map((permission) => (
                  <PermissionBadge key={permission} permission={permission} />
                ))
              ) : (
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-800">
                  No admin permissions
                </span>
              )}
            </div>
            <AdminActionList items={capabilityNotes} />
          </div>
        </AdminPanel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
        <AdminPanel
          description="These authored items and requests show how this account is participating in the publishing system."
          eyebrow="System footprint"
          title="Posts, requests, and comments"
        >
          <div className="space-y-5">
            <Section
              icon={PenSquare}
              title={`Authored posts (${summary.authoredPosts.length})`}
            >
              {summary.authoredPosts.length ? (
                summary.authoredPosts.map((post) => (
                  <Link
                    className="block rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-sm leading-7 text-[color:var(--muted-ink)] transition hover:border-[color:var(--accent)]"
                    href={`/admin/posts/${post.id}`}
                    key={post.id}
                  >
                    <span className="font-semibold text-[color:var(--ink)]">{post.currentRevision.title}</span>
                    <span className="block">{post.status} · Revision #{post.currentRevision.number}</span>
                  </Link>
                ))
              ) : (
                <EmptyLine text="No authored posts found." />
              )}
            </Section>

            <Section
              icon={Shield}
              title={`Requests (${summary.draftRequests.length + summary.editRequests.length})`}
            >
              {summary.draftRequests.length || summary.editRequests.length ? (
                <>
                  {summary.draftRequests.map((request) => (
                    <div
                      className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-sm leading-7 text-[color:var(--muted-ink)]"
                      key={request.id}
                    >
                      <span className="font-semibold text-[color:var(--ink)]">{request.title}</span>
                      <span className="block">{request.status} · {formatAdminDate(request.createdAt)}</span>
                    </div>
                  ))}
                  {summary.editRequests.map((request) => (
                    <div
                      className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-sm leading-7 text-[color:var(--muted-ink)]"
                      key={request.id}
                    >
                      <span className="font-semibold text-[color:var(--ink)]">
                        {request.post.currentRevision.title}
                      </span>
                      <span className="block">{request.status} · {formatAdminDate(request.createdAt)}</span>
                    </div>
                  ))}
                </>
              ) : (
                <EmptyLine text="No draft or edit requests found." />
              )}
            </Section>

            <Section
              icon={MessageSquareMore}
              title={`Comments (${summary.comments.length})`}
            >
              {summary.comments.length ? (
                summary.comments.map((entry) => (
                  <div
                    className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-sm leading-7 text-[color:var(--muted-ink)]"
                    key={entry.comment.id}
                  >
                    <span className="block font-semibold text-[color:var(--ink)]">{entry.comment.body}</span>
                    <span className="block">{entry.comment.status} · depth {entry.depth} · {formatAdminDate(entry.comment.createdAt)}</span>
                  </div>
                ))
              ) : (
                <EmptyLine text="No comments found." />
              )}
            </Section>
          </div>
        </AdminPanel>

        <AdminPanel
          description="Audit trails and review actions should stay close to the user record."
          eyebrow="Activity"
          title="Recent staff-visible activity"
        >
          {summary.auditTrail.length ? (
            <AdminTimeline
              items={summary.auditTrail.map((entry) => ({
                id: entry.id,
                title: getAuditActionLabel(entry.action),
                detail: entry.post?.currentRevision.title ?? entry.actor?.name ?? "Platform action",
                timestamp: entry.createdAt,
              }))}
            />
          ) : (
            <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4 text-sm leading-7 text-[color:var(--muted-ink)]">
              No audit items currently reference this user.
            </div>
          )}
        </AdminPanel>
      </div>
    </div>
  );
}

function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
        {label}
      </span>
      {children}
      <span className="block text-sm leading-6 text-[color:var(--muted-ink)]">{hint}</span>
    </label>
  );
}

function ToggleField({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex gap-3 rounded-[1.3rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-3">
      <input
        className="mt-1 h-4 w-4 accent-[color:var(--accent)]"
        defaultChecked={defaultChecked}
        name={name}
        type="checkbox"
      />
      <span className="space-y-1">
        <span className="block font-semibold text-[color:var(--ink)]">{label}</span>
        <span className="block text-sm leading-6 text-[color:var(--muted-ink)]">{hint}</span>
      </span>
    </label>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof PenSquare;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-[color:var(--panel)] p-2 text-[color:var(--accent-strong)]">
          <Icon className="size-4" />
        </div>
        <p className="font-semibold text-[color:var(--ink)]">{title}</p>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function EmptyLine({ text }: { text: string }) {
  return (
    <div className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-sm leading-7 text-[color:var(--muted-ink)]">
      {text}
    </div>
  );
}
