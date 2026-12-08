import type { Todo } from "../todo.types";

export function makeTodo(id: string, startAt: Date | null, completedAt: string | null = null): Todo {
  const createdAt = new Date(2026, 11, 1).toISOString();
  return {
    id,
    departmentId: "department",
    raw: id,
    title: id,
    startAt: startAt?.toISOString() ?? null,
    completedAt,
    createdAt,
    updatedAt: createdAt,
  };
}
