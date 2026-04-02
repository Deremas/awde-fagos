import Link from "next/link";
import { redirect } from "next/navigation";

import { updateSiteSettingsAction } from "@/server/actions/admin";
import { getAdminActor } from "@/server/admin/access";
import { auth } from "@/lib/auth";
import {
  featureKeys,
  getEnvironmentFeatureOverrides,
  getFeatureDefinitionsByGroup,
  isFeatureLockedByEnvironment,
} from "@/lib/features";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AdminInlineNotice,
  AdminKeyValueGrid,
  AdminPageHeader,
  AdminPanel,
} from "@/components/admin/admin-ui";
import { getAdminSnapshot } from "@/server/data/repository";

const selectClassName =
  "flex h-12 w-full rounded-full border border-[color:var(--line)] bg-[color:var(--paper-elevated)] px-4 text-[0.95rem] text-[color:var(--ink)] outline-none transition focus:border-[color:var(--accent)]";

type PageProps = {
  searchParams?: Promise<{
    action?: string | string[];
  }>;
};

export default async function SettingsPage({ searchParams }: PageProps) {
  const snapshot = await getAdminSnapshot();
  const actor = await getAdminActor();
  const resolvedSearchParams = await searchParams;
  const action = Array.isArray(resolvedSearchParams?.action)
    ? resolvedSearchParams?.action?.[0]
    : resolvedSearchParams?.action;
  const featureGroups = getFeatureDefinitionsByGroup();
  const envOverrides = getEnvironmentFeatureOverrides();
  const enabledFeatureCount = Object.values(snapshot.settings.featureFlags).filter(Boolean).length;
  const lockedFeatures = Object.entries(envOverrides);

  if (auth && actor && actor.role !== "ADMIN") {
    redirect("/admin");
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/admin/users">Open users</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/admin/comments">Comment moderation</Link>
            </Button>
          </>
        }
        badges={
          actor?.role === "ADMIN" ? (
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-3 py-2 text-sm text-emerald-950">
              Live settings write access enabled
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-[color:var(--line)] bg-[color:var(--paper)] px-3 py-2 text-sm text-[color:var(--muted-ink)]">
              Preview mode
            </span>
          )
        }
        description="Settings define how much authority editors hold, whether public discussion is open, and which defaults shape the site and the editorial workflow."
        eyebrow="Settings"
        title="Editorial rules, defaults, and public behavior"
      />

      {action === "saved" ? (
        <AdminInlineNotice tone="success">
          Site settings were saved to the database and the admin workspace was revalidated.
        </AdminInlineNotice>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <AdminPanel
          description="This is the live write surface for the current settings model."
          eyebrow="Configuration"
          title="Update persisted settings"
        >
          {actor?.role === "ADMIN" ? (
            <form action={updateSiteSettingsAction} className="space-y-5">
              <input name="returnTo" type="hidden" value="/admin/settings" />
              <FormField
                hint="Primary publication identity used across the public surface."
                label="Site title"
              >
                <Input
                  defaultValue={snapshot.settings.siteTitle}
                  maxLength={120}
                  name="siteTitle"
                  required
                />
              </FormField>
              <FormField
                hint="Short product summary for public metadata, summaries, and social surfaces."
                label="Site description"
              >
                <Textarea
                  defaultValue={snapshot.settings.siteDescription}
                  maxLength={240}
                  name="siteDescription"
                  required
                />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  hint="Used as the editorial default for new content."
                  label="Default locale"
                >
                  <select
                    className={selectClassName}
                    defaultValue={snapshot.settings.defaultLocale}
                    name="defaultLocale"
                  >
                    <option value="am">Amharic</option>
                    <option value="en">English</option>
                  </select>
                </FormField>
                <FormField
                  hint="Reader preferences can still override this by cookie."
                  label="Default theme"
                >
                  <select
                    className={selectClassName}
                    defaultValue={snapshot.settings.defaultTheme}
                    name="defaultTheme"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </FormField>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <ToggleField
                  defaultChecked={snapshot.settings.editorCanPublish}
                  hint="Allow editors to publish approved revisions without admin handoff."
                  label="Editors can publish"
                  name="editorCanPublish"
                />
                <ToggleField
                  defaultChecked={snapshot.settings.commentsEnabled}
                  hint="Controls whether authenticated users can create new comments."
                  label="Comments enabled"
                  name="commentsEnabled"
                />
              </div>
              <div className="space-y-4 border-t border-[color:var(--line)] pt-5">
                <div className="space-y-2">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                    Feature controls
                  </p>
                  <p className="text-sm leading-6 text-[color:var(--muted-ink)]">
                    These flags control major public and admin product surfaces. Environment overrides
                    still win when a deployment needs a hard on/off decision.
                  </p>
                </div>
                {lockedFeatures.length ? (
                  <AdminInlineNotice tone="warning">
                    Environment overrides are currently locking{" "}
                    <strong>{lockedFeatures.length}</strong> feature
                    {lockedFeatures.length === 1 ? "" : "s"}:{" "}
                    {lockedFeatures
                      .map(([key, value]) => `${key}=${value ? "on" : "off"}`)
                      .join(", ")}
                  </AdminInlineNotice>
                ) : null}
                {featureGroups.map(({ group, items }) => (
                  <div className="space-y-3" key={group}>
                    <p className="text-sm font-semibold text-[color:var(--ink)]">{group}</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {items.map((item) => (
                        <ToggleField
                          defaultChecked={snapshot.settings.featureFlags[item.key]}
                          disabled={isFeatureLockedByEnvironment(item.key)}
                          hint={item.description}
                          key={item.key}
                          label={item.label}
                          name={`feature-${item.key}`}
                          status={
                            isFeatureLockedByEnvironment(item.key)
                              ? `Env locked ${envOverrides[item.key] ? "on" : "off"}`
                              : snapshot.settings.featureFlags[item.key]
                                ? "Enabled"
                                : "Disabled"
                          }
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <Button type="submit">Save settings</Button>
                <Button asChild type="button" variant="outline">
                  <Link href="/">View public site</Link>
                </Button>
              </div>
            </form>
          ) : (
            <AdminInlineNotice>
              Live settings updates require a configured auth and database runtime. This preview still
              shows the exact fields that will be editable in production.
            </AdminInlineNotice>
          )}
        </AdminPanel>

        <AdminPanel
          description="These values reflect the current database-backed configuration used by the admin workspace."
          eyebrow="Current settings"
          title="Live configuration summary"
        >
          <AdminKeyValueGrid
            items={[
              {
                label: "Site title",
                value: snapshot.settings.siteTitle,
                hint: "Primary publication identity used across the public surface.",
              },
              {
                label: "Site description",
                value: snapshot.settings.siteDescription,
                hint: "Short product summary for public and metadata contexts.",
              },
              {
                label: "Editor publish policy",
                value: snapshot.settings.editorCanPublish ? "Enabled" : "Admin only",
                hint: snapshot.settings.editorCanPublish
                  ? "Editors may approve and publish without admin handoff."
                  : "Editors can review, but admins retain final publish control.",
              },
              {
                label: "Comments",
                value: snapshot.settings.commentsEnabled ? "Enabled" : "Disabled",
                hint: "Controls whether the authenticated comment route accepts new writes.",
              },
              {
                label: "Default locale",
                value: snapshot.settings.defaultLocale.toUpperCase(),
                hint: "Used as the editorial default for new content and site framing.",
              },
              {
                label: "Default theme",
                value: snapshot.settings.defaultTheme,
                hint: "Reader preference still persists separately in cookies.",
              },
              {
                label: "Enabled features",
                value: `${enabledFeatureCount} / ${featureKeys.length}`,
                hint: "Centralized feature controls now drive major public and admin surfaces.",
              },
              {
                label: "Environment overrides",
                value: lockedFeatures.length ? `${lockedFeatures.length} active` : "None",
                hint: lockedFeatures.length
                  ? "Deployment-level overrides take precedence over admin toggles."
                  : "No hard feature locks are currently applied from environment config.",
              },
            ]}
            columns={2}
          />
          <div className="mt-5 space-y-3">
            {featureGroups.map(({ group, items }) => (
              <div key={group}>
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                  {group}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {items.map((item) => (
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${
                        snapshot.settings.featureFlags[item.key]
                          ? "border-emerald-200 bg-emerald-100 text-emerald-950"
                          : "border-zinc-200 bg-zinc-100 text-zinc-800"
                      }`}
                      key={item.key}
                    >
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <AdminPanel
          description="The settings page should explain the downstream effect of each policy rather than only toggling booleans."
          eyebrow="Policy impact"
          title="What each major switch changes"
        >
          <div className="space-y-4">
            <ImpactCard
              body="When enabled, editors can move an approved revision to publication without waiting for an admin. When disabled, editors still review but cannot take the final publish action."
              title="`editorCanPublish`"
            />
            <ImpactCard
              body="When disabled, guests and readers can still read existing public discussion, but authenticated comment creation should be blocked at the API layer."
              title="`commentsEnabled`"
            />
            <ImpactCard
              body="Default locale and theme steer the experience for first-time users, but cookies continue to hold user-level preference overrides."
              title="Default locale and theme"
            />
          </div>
        </AdminPanel>

        <AdminPanel
          description="These rules should remain stable even as the admin write surface expands."
          eyebrow="Rules to preserve"
          title="Settings should never undermine these constraints"
        >
          <ul className="space-y-3 text-sm leading-7 text-[color:var(--muted-ink)]">
            <li>Published posts should not become directly editable by authors through settings shortcuts.</li>
            <li>Draft access remains separate from role so contributor onboarding can stay controlled.</li>
            <li>Scheduling must preserve exact publish date and time instead of being treated as a vague future state.</li>
            <li>Archive should remain the preferred content-retention action over destructive deletion.</li>
          </ul>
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
  disabled = false,
  status,
}: {
  name: string;
  label: string;
  hint: string;
  defaultChecked: boolean;
  disabled?: boolean;
  status?: string;
}) {
  return (
    <label className="flex h-full gap-3 rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
      <input
        className="mt-1 h-4 w-4 accent-[color:var(--accent)]"
        defaultChecked={defaultChecked}
        disabled={disabled}
        name={name}
        type="checkbox"
      />
      <span className="space-y-2">
        <span className="block font-semibold text-[color:var(--ink)]">
          {label}
          {status ? (
            <span className="ml-2 text-xs font-medium uppercase tracking-[0.14em] text-[color:var(--muted-ink)]">
              {status}
            </span>
          ) : null}
        </span>
        <span className="block text-sm leading-6 text-[color:var(--muted-ink)]">{hint}</span>
      </span>
    </label>
  );
}

function ImpactCard({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
      <p className="font-semibold text-[color:var(--ink)]">{title}</p>
      <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">{body}</p>
    </div>
  );
}
