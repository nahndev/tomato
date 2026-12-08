"use client";

import { useSession } from "@/modules/auth";
import { PermissionSetup } from "@/modules/permissions";

export default function Page() {
  const { user } = useSession();
  return user ? <PermissionSetup departmentId={user.departmentId} /> : null;
}
