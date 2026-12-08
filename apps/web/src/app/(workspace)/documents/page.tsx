"use client";

import { useSession } from "@/modules/auth";
import { DocumentList } from "@/modules/documents";

export default function Page() {
  const { user } = useSession();
  return user ? <DocumentList departmentId={user.departmentId} /> : null;
}
