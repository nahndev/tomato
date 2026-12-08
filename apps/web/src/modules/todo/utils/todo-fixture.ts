import type { Todo } from "../todo.types";

export function makeTodo(
  id: string,
  deadlineAt: Date | null,
  completedAt: string | null = null,
  ownerId = "owner",
): Todo {
  const createdAt = new Date(2026, 11, 1).toISOString();
  return {
    id,
    departmentId: "department",
    ownerId,
    raw: id,
    title: id,
    deadlineAt: deadlineAt?.toISOString() ?? null,
    completedAt,
    createdAt,
    updatedAt: createdAt,
  };
}
