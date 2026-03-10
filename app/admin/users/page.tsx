import { Card } from "@/components/ui/card";
import { getAdminSnapshot } from "@/server/data/repository";

export default async function UsersPage() {
  const snapshot = await getAdminSnapshot();

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {snapshot.users.map((user) => (
        <Card className="p-5" key={user.id}>
          <p className="font-semibold text-[color:var(--ink)]">{user.name}</p>
          <p className="mt-1 text-sm text-[color:var(--muted-ink)]">{user.email}</p>
          <div className="mt-4 grid gap-2 text-sm text-[color:var(--muted-ink)]">
            <p>Role: {user.role}</p>
            <p>Can create draft: {user.canCreateDraft ? "Yes" : "No"}</p>
            <p>Membership: {user.isMember ? "Active" : "Inactive"}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
