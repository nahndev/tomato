import type { Todo } from "../todo.types";

export function makeTodo(id: string, startAt: Date | null, completedAt: string | null = null): Todo {
  const createdAt = new Date(2026, 11, 1).toISOString();
  return {
    id,
    departmentId: "department",
    title: id,
    startAt: startAt?.toISOString() ?? null,
    completedAt,
    createdAt,
    updatedAt: createdAt,
  };
}
