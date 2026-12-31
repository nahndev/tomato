"use client";

import { useSession } from "@/modules/auth";
import { DepartmentCertifications } from "@/modules/certification";
import { PageLayout } from "@/modules/system";

export default function Page() {
  const { user } = useSession();
  return (
    <PageLayout title="Certifications" description="Certifications of every user of the department" search>
      {user ? <DepartmentCertifications departmentId={user.departmentId} /> : null}
    </PageLayout>
  );
}
