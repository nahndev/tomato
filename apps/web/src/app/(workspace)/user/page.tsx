"use client";

import { useSession } from "@/modules/auth";
import { UserList } from "@/modules/user";
import { PageLayout } from "@/modules/system";

export default function Page() {
  const { user } = useSession();
  return (
    <PageLayout title="Users" description="Members of your department" search>
      {user ? <UserList departmentId={user.departmentId} /> : null}
    </PageLayout>
  );
}
