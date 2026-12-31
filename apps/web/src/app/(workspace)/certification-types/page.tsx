"use client";

import { useSession } from "@/modules/auth";
import { CertificationTypeList } from "@/modules/certification-type";
import { PageLayout } from "@/modules/system";

export default function Page() {
  const { user } = useSession();
  return (
    <PageLayout title="Certification types" description="Kinds of certifications, and when they warn before expiring" search>
      {user ? <CertificationTypeList departmentId={user.departmentId} /> : null}
    </PageLayout>
  );
}
