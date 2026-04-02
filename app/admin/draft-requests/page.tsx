import Link from "next/link";
import { redirect } from "next/navigation";
import { PenLine, ShieldCheck, UserRoundPlus } from "lucide-react";

import { reviewDraftRequestAction } from "@/server/actions/admin";
import { getAdminActor } from "@/server/admin/access";
import { auth } from "@/lib/auth";
import {
  buildFilterHref,
  formatAdminDate,
  getSingleSearchParam,
} from "@/lib/admin";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AdminFilterBar,
  AdminInlineNotice,
  AdminPageHeader,
  AdminPanel,
  DraftRequestStatusBadge,
  LocaleBadge,
  RoleBadge,
} from "@/components/admin/admin-ui";
import { getAdminSnapshot } from "@/server/data/repository";

type PageProps = {
  searchParams?: Promise<{
    status?: string | string[];
    action?: string | string[];
  }>;
};

export default async function DraftRequestsPage({ searchParams }: PageProps) {
  const snapshot = await getAdminSnapshot();
  const actor = await getAdminActor();
  const resolvedSearchParams = await searchParams;
  const currentStatus = getSingleSearchParam(resolvedSearchParams?.status);
  const action = getSingleSearchParam(resolvedSearchParams?.action);
  const requests = snapshot.draftRequests.filter(
    (request) => !currentStatus || request.status === currentStatus,
  );
  const pendingCount = snapshot.draftRequests.filter((request) => request.status === "PENDING").length;
  const approvedCount = snapshot.draftRequests.filter((request) => request.status === "APPROVED").length;
  const rejectedCount = snapshot.draftRequests.filter((request) => request.status === "REJECTED").length;
  const canReviewRequests = actor?.role === "EDITOR" || actor?.role === "ADMIN";
  const returnTo = currentStatus ? `/admin/draft-requests?status=${currentStatus}` : "/admin/draft-requests";

  if (auth && actor?.role === "AUTHOR") {
    redirect("/admin");
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/users">Open users</Link>
          </Button>
        }
        badges={
          <>
            <span className="inline-flex items-center rounded-full border border-[color:var(--line)] bg-[color:var(--paper)] px-3 py-2 text-sm text-[color:var(--muted-ink)]">
              {requests.length} requests shown
            </span>
            {canReviewRequests ? (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-3 py-2 text-sm text-emerald-950">
                Live review enabled
              </span>
            ) : null}
          </>
        }
        description="Draft requests let you approve writing access without promoting every contributor to a permanent elevated role. This page should make those decisions explicit and reviewable."
        eyebrow="Draft requests"
        title="Who is asking to enter the authoring workflow"
      />

      {action === "saved" ? (
        <AdminInlineNotice tone="success">
          Draft request review was saved. Approved requests now grant live draft access to the requester.
        </AdminInlineNotice>
      ) : null}

      {!canReviewRequests ? (
        <AdminInlineNotice tone="warning">
          This queue is visible for context, but only editors and admins can approve or reject draft-access
          requests.
        </AdminInlineNotice>
      ) : null}

      <AdminPanel
        description="Draft access remains separate from role so editorial control can stay narrow and reversible."
        eyebrow="Filter"
        title="Request states"
      >
        <AdminFilterBar
          label="Status"
          options={[
            {
              href: buildFilterHref("/admin/draft-requests", { status: currentStatus }, "status"),
              label: "All",
              active: !currentStatus,
              count: snapshot.draftRequests.length,
            },
            {
              href: buildFilterHref(
                "/admin/draft-requests",
                { status: currentStatus },
                "status",
                "PENDING",
              ),
              label: "Pending",
              active: currentStatus === "PENDING",
              count: pendingCount,
            },
            {
              href: buildFilterHref(
                "/admin/draft-requests",
                { status: currentStatus },
                "status",
                "APPROVED",
              ),
              label: "Approved",
              active: currentStatus === "APPROVED",
              count: approvedCount,
            },
            {
              href: buildFilterHref(
                "/admin/draft-requests",
                { status: currentStatus },
                "status",
                "REJECTED",
              ),
              label: "Rejected",
              active: currentStatus === "REJECTED",
              count: rejectedCount,
            },
          ]}
        />
      </AdminPanel>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <AdminPanel
          description="Each request should capture the topic, the contributor, and enough context to make a measured access decision."
          eyebrow="Queue"
          title="Incoming creator requests"
        >
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                className="rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                key={request.id}
              >
                <div className="flex flex-wrap gap-2">
                  <DraftRequestStatusBadge status={request.status} />
                  <RoleBadge role={request.requester.role} />
                  <LocaleBadge locale={request.requester.preferredLocale} />
                </div>
                <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[color:var(--ink)]">{request.title}</p>
                    <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                      {request.details}
                    </p>
                  </div>
                  <div className="rounded-[1.35rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-3 text-sm text-[color:var(--muted-ink)]">
                    <p className="font-semibold text-[color:var(--ink)]">{request.requester.name}</p>
                    <p className="mt-1">{request.requester.email}</p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 border-t border-[color:var(--line)] pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                      Requested
                    </p>
                    <p className="mt-1 text-sm text-[color:var(--ink)]">
                      {formatAdminDate(request.createdAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                      Review note
                    </p>
                    <p className="mt-1 text-sm text-[color:var(--ink)]">
                      {request.reviewNote ?? "No review note yet."}
                    </p>
                  </div>
                </div>
                {canReviewRequests ? (
                  <form action={reviewDraftRequestAction} className="mt-4 space-y-3 border-t border-[color:var(--line)] pt-4">
                    <input name="draftRequestId" type="hidden" value={request.id} />
                    <input name="returnTo" type="hidden" value={returnTo} />
                    <label className="block space-y-2">
                      <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                        Review note
                      </span>
                      <Textarea
                        defaultValue={request.reviewNote ?? ""}
                        disabled={request.status !== "PENDING"}
                        name="reviewNote"
                        placeholder="Record why access is approved or rejected."
                      />
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        disabled={request.status !== "PENDING"}
                        name="decision"
                        size="sm"
                        type="submit"
                        value="APPROVED"
                      >
                        Approve and grant access
                      </Button>
                      <Button
                        disabled={request.status !== "PENDING"}
                        name="decision"
                        size="sm"
                        type="submit"
                        value="REJECTED"
                        variant="outline"
                      >
                        Reject request
                      </Button>
                    </div>
                  </form>
                ) : null}
              </div>
            ))}
          </div>
        </AdminPanel>

        <div className="space-y-6">
          <AdminPanel
            description="A good draft request screen explains what approval changes operationally."
            eyebrow="Decision criteria"
            title="What approval should do"
          >
            <div className="space-y-3">
              <CriteriaCard
                icon={UserRoundPlus}
                text="Approval should enable draft creation without forcing a full role change when a narrow permission is enough."
                title="Grant scoped authoring access"
              />
              <CriteriaCard
                icon={ShieldCheck}
                text="Rejection should preserve history and leave a note, because request context may matter later."
                title="Preserve request history"
              />
              <CriteriaCard
                icon={PenLine}
                text="Draft access can be revoked later if editorial trust or workflow behavior changes."
                title="Keep access reversible"
              />
            </div>
          </AdminPanel>

          <AdminPanel
            description="This breakdown helps you see whether the pipeline is opening too fast or too slowly."
            eyebrow="Summary"
            title="Request distribution"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <SummaryCard label="Pending" value={pendingCount} />
              <SummaryCard label="Approved" value={approvedCount} />
              <SummaryCard label="Rejected" value={rejectedCount} />
            </div>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

function CriteriaCard({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof UserRoundPlus;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-[color:var(--panel)] p-2 text-[color:var(--accent-strong)]">
          <Icon className="size-4" />
        </div>
        <p className="font-semibold text-[color:var(--ink)]">{title}</p>
      </div>
      <p className="mt-3 text-sm leading-7 text-[color:var(--muted-ink)]">{text}</p>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[1.4rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4">
      <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
        {label}
      </p>
      <p className="mt-3 text-2xl font-semibold text-[color:var(--ink)]">{value}</p>
    </div>
  );
}
