"use client";

import { useSession } from "@/modules/auth";
import { RoleList } from "@/modules/roles";

export default function Page() {
  const { user } = useSession();
  return user ? <RoleList departmentId={user.departmentId} /> : null;
}
