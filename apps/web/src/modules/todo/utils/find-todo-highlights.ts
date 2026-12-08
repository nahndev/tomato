import type { Todo } from "../todo.types";
import { isPending } from "./is-pending";

export interface TodoHighlights {
  currentIds: Set<string>;
  delayedIds: Set<string>;
}

export const NO_HIGHLIGHTS: TodoHighlights = { currentIds: new Set(), delayedIds: new Set() };

// Current = open todo(s) with the earliest start; delayed = started while an earlier one is still open.
export function findTodoHighlights(todos: Todo[], now = new Date()): TodoHighlights {
  const scheduled = todos.filter((todo) => !todo.completedAt && todo.startAt);
  const startTime = (todo: Todo) => new Date(todo.startAt as string).getTime();
  const soonest = Math.min(...scheduled.map(startTime));
  const currentIds = new Set(scheduled.filter((todo) => startTime(todo) === soonest).map((todo) => todo.id));
  const delayedIds = new Set(
    scheduled.filter((todo) => !currentIds.has(todo.id) && isPending(todo, now)).map((todo) => todo.id),
  );
  return { currentIds, delayedIds };
}
