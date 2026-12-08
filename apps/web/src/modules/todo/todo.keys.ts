import type { TodoRange } from "./todo.types";

export const todoKeys = {
  all: (departmentId: string) => ["departments", departmentId, "todos"] as const,
  range: (departmentId: string, range: TodoRange) => [...todoKeys.all(departmentId), range] as const,
};
