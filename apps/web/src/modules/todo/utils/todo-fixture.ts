import type { Todo } from "../todo.types";

export function makeTodo(
  id: string,
  startAt: Date | null,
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
    startAt: startAt?.toISOString() ?? null,
    completedAt,
    createdAt,
    updatedAt: createdAt,
  };
}
