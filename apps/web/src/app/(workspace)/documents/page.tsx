"use client";

import { useSession } from "@/modules/auth";
import { DocumentList } from "@/modules/documents";
import { PageLayout } from "@/modules/system";

export default function Page() {
  const { user } = useSession();
  return (
    <PageLayout title="Documents" description="Documents of your department" search>
      {user ? <DocumentList departmentId={user.departmentId} /> : null}
    </PageLayout>
  );
}
