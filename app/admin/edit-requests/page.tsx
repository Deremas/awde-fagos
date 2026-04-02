import Link from "next/link";
import { FileDiff, FileSearch, ShieldAlert } from "lucide-react";

import {
  buildFilterHref,
  formatAdminDate,
  getSingleSearchParam,
} from "@/lib/admin";
import { Button } from "@/components/ui/button";
import {
  AdminFilterBar,
  AdminPageHeader,
  AdminPanel,
  EditRequestStatusBadge,
  PostStatusBadge,
  PostTypeBadge,
} from "@/components/admin/admin-ui";
import { getAdminSnapshot } from "@/server/data/repository";

type PageProps = {
  searchParams?: Promise<{
    status?: string | string[];
  }>;
};

export default async function EditRequestsPage({ searchParams }: PageProps) {
  const snapshot = await getAdminSnapshot();
  const currentStatus = getSingleSearchParam((await searchParams)?.status);
  const requests = snapshot.editRequests.filter(
    (request) => !currentStatus || request.status === currentStatus,
  );
  const pendingCount = snapshot.editRequests.filter((request) => request.status === "PENDING").length;
  const approvedCount = snapshot.editRequests.filter((request) => request.status === "APPROVED").length;
  const rejectedCount = snapshot.editRequests.filter((request) => request.status === "REJECTED").length;
  const cancelledCount = snapshot.editRequests.filter((request) => request.status === "CANCELLED").length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/posts">Open posts inventory</Link>
          </Button>
        }
        description="Edit requests preserve trust after publication. Instead of letting authors silently alter live content, this queue makes proposed changes visible, reviewable, and revision-safe."
        eyebrow="Edit requests"
        title="Post-publication changes without direct live edits"
      />

      <AdminPanel
        description="Filter the post-publication request queue by decision state."
        eyebrow="Filter"
        title="Request states"
      >
        <AdminFilterBar
          label="Status"
          options={[
            {
              href: buildFilterHref("/admin/edit-requests", { status: currentStatus }, "status"),
              label: "All",
              active: !currentStatus,
              count: snapshot.editRequests.length,
            },
            {
              href: buildFilterHref("/admin/edit-requests", { status: currentStatus }, "status", "PENDING"),
              label: "Pending",
              active: currentStatus === "PENDING",
              count: pendingCount,
            },
            {
              href: buildFilterHref("/admin/edit-requests", { status: currentStatus }, "status", "APPROVED"),
              label: "Approved",
              active: currentStatus === "APPROVED",
              count: approvedCount,
            },
            {
              href: buildFilterHref("/admin/edit-requests", { status: currentStatus }, "status", "REJECTED"),
              label: "Rejected",
              active: currentStatus === "REJECTED",
              count: rejectedCount,
            },
            {
              href: buildFilterHref("/admin/edit-requests", { status: currentStatus }, "status", "CANCELLED"),
              label: "Cancelled",
              active: currentStatus === "CANCELLED",
              count: cancelledCount,
            },
          ]}
        />
      </AdminPanel>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <AdminPanel
          description="Every request should stay tied to the currently published post, the requester, and the proposed change note."
          eyebrow="Queue"
          title="Requested live-content changes"
        >
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                className="rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--paper)] p-4"
                key={request.id}
              >
                <div className="flex flex-wrap gap-2">
                  <EditRequestStatusBadge status={request.status} />
                  <PostStatusBadge status={request.post.status} />
                  <PostTypeBadge type={request.post.type} />
                </div>
                <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[color:var(--ink)]">
                      {request.post.currentRevision.title}
                    </p>
                    <p className="mt-2 text-sm leading-7 text-[color:var(--muted-ink)]">
                      {request.message}
                    </p>
                  </div>
                  <div className="rounded-[1.35rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-4 py-3 text-sm text-[color:var(--muted-ink)]">
                    <p className="font-semibold text-[color:var(--ink)]">{request.requester.name}</p>
                    <p className="mt-1">{formatAdminDate(request.createdAt)}</p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 border-t border-[color:var(--line)] pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                      Review note
                    </p>
                    <p className="mt-1 text-sm text-[color:var(--ink)]">
                      {request.reviewNote ?? "No review note yet."}
                    </p>
                  </div>
                  <div>
                    <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[color:var(--muted-ink)]">
                      Suggested HTML
                    </p>
                    <p className="mt-1 text-sm text-[color:var(--ink)]">
                      {request.suggestedHtml ? "Included in request payload." : "No HTML suggestion attached."}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/admin/posts/${request.post.id}`}>Post details</Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link href={`/admin/review/${request.post.id}`}>Review context</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>

        <div className="space-y-6">
          <AdminPanel
            description="The edit-request screen should reinforce why published content is handled differently from drafts."
            eyebrow="Why this queue matters"
            title="Trust-preserving rules"
          >
            <div className="space-y-3">
              <PrincipleCard
                icon={ShieldAlert}
                text="Published content must not be directly overwritten by authors once it is live."
                title="No direct live editing"
              />
              <PrincipleCard
                icon={FileDiff}
                text="An approved edit request should produce a new revision rather than mutate historical content in place."
                title="Revision-first changes"
              />
              <PrincipleCard
                icon={FileSearch}
                text="Reviewers need the request note, suggested change, and current post context together before deciding."
                title="Contextual review"
              />
            </div>
          </AdminPanel>

          <AdminPanel
            description="A small summary keeps the queue legible at a glance."
            eyebrow="Summary"
            title="Request distribution"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <SummaryCard label="Pending" value={pendingCount} />
              <SummaryCard label="Approved" value={approvedCount} />
              <SummaryCard label="Rejected" value={rejectedCount} />
              <SummaryCard label="Cancelled" value={cancelledCount} />
            </div>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

function PrincipleCard({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof ShieldAlert;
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
