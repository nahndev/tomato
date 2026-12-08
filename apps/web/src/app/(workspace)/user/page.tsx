"use client";

import { useSession } from "@/modules/auth";
import { UserList } from "@/modules/user";

export default function Page() {
  const { user } = useSession();
  return user ? <UserList departmentId={user.departmentId} /> : null;
}
