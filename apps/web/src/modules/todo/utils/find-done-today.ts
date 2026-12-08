import type { Todo } from "../todo.types";
import { startOfDay } from "./date-range";

// Todos completed today, latest first: the history api only returns those completed before today.
export function findDoneToday(todos: Todo[], now = new Date()): Todo[] {
  const today = startOfDay(now);
  return todos
    .filter((todo) => todo.completedAt && new Date(todo.completedAt) >= today)
    .sort((a, b) => (b.completedAt as string).localeCompare(a.completedAt as string));
}
