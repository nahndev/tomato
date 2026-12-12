"use client";

import { useSession } from "@/modules/auth";
import { PermissionSetup } from "@/modules/permissions";
import { PageLayout } from "@/modules/system";

export default function Page() {
  const { user } = useSession();
  return (
    <PageLayout title="Permissions" description="What each role can do with documents and users">
      {user ? <PermissionSetup departmentId={user.departmentId} /> : null}
    </PageLayout>
  );
}
