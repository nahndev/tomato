import type { User } from "@/modules/user";

type TodoUser = Pick<User, "id" | "name" | "familyName">;

// The current user first, then the others by name.
export function orderTodoUsers<T extends TodoUser>(users: T[], currentUserId?: string): T[] {
  const isCurrent = (user: T) => Number(user.id === currentUserId);
  return [...users].sort(
    (a, b) =>
      isCurrent(b) - isCurrent(a) ||
      a.name.localeCompare(b.name) ||
      (a.familyName ?? "").localeCompare(b.familyName ?? ""),
  );
}
