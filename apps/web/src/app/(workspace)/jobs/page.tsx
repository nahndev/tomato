"use client";

import { useSession } from "@/modules/auth";
import { JobList } from "@/modules/job";
import { PageLayout } from "@/modules/system";

export default function Page() {
  const { user } = useSession();
  return (
    <PageLayout title="Jobs" description="What the users of the department do" search>
      {user ? <JobList departmentId={user.departmentId} /> : null}
    </PageLayout>
  );
}
