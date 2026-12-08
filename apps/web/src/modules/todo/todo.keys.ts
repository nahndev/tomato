import type { TodoRange } from "./todo.types";

export const todoKeys = {
  all: (departmentId: string) => ["departments", departmentId, "todos"] as const,
  range: (departmentId: string, range: TodoRange) => [...todoKeys.all(departmentId), range] as const,
  history: (departmentId: string, before: string, ownerId?: string) =>
    [...todoKeys.all(departmentId), "history", before, ownerId ?? null] as const,
};
