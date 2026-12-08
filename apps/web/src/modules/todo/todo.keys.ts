import type { TodoRange } from "./todo.types";

export const todoKeys = {
  all: (departmentId: string) => ["departments", departmentId, "todos"] as const,
  range: (departmentId: string, range: TodoRange, ownerId?: string) =>
    [...todoKeys.all(departmentId), range, ownerId ?? null] as const,
  history: (departmentId: string, before: string, ownerId?: string) =>
    [...todoKeys.all(departmentId), "history", before, ownerId ?? null] as const,
};
