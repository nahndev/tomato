"use client";

import { useSession } from "@/modules/auth";
import { RoleList } from "@/modules/roles";
import { PageLayout } from "@/modules/system";

export default function Page() {
  const { user } = useSession();
  return (
    <PageLayout title="Roles" description="Roles and the members who hold them" search>
      {user ? <RoleList departmentId={user.departmentId} /> : null}
    </PageLayout>
  );
}
