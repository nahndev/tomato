import type { Todo } from "../todo.types";
import { addDays, startOfDay } from "./date-range";

export function isPending(todo: Todo, now = new Date()) {
  if (todo.completedAt || !todo.deadlineAt) return false;
  const deadline = new Date(todo.deadlineAt);
  return deadline >= now && deadline < addDays(startOfDay(now), 1);
}
