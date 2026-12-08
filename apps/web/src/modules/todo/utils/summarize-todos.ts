import type { Todo } from "../todo.types";
import { addDays, startOfDay } from "./date-range";
import { isPending } from "./is-pending";

export interface TodoSummary {
  total: number;
  doneCount: number;
  openCount: number;
  overdueCount: number;
  /** The open todo to work on now. */
  focus: Todo | null;
}

export const EMPTY_TODO_SUMMARY: TodoSummary = { total: 0, doneCount: 0, openCount: 0, overdueCount: 0, focus: null };

// Today's progress; `todos` must be sorted by deadline (none last), so the focus is the earliest open one.
export function summarizeTodos(todos: Todo[], now = new Date()): TodoSummary {
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const doneCount = todos.filter((todo) => todo.completedAt && new Date(todo.completedAt) >= today).length;
  const open = todos.filter((todo) => !todo.completedAt && (!todo.deadlineAt || new Date(todo.deadlineAt) < tomorrow));
  return {
    total: doneCount + open.length,
    doneCount,
    openCount: open.length,
    overdueCount: open.filter((todo) => isPending(todo, now)).length,
    focus: open[0] ?? null,
  };
}
