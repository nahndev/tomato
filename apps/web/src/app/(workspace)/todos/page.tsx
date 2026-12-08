"use client";

import { useSession } from "@/modules/auth";
import { TodoPage } from "@/modules/todo";

export default function Page() {
  const { user } = useSession();
  return user ? <TodoPage departmentId={user.departmentId} /> : null;
}
