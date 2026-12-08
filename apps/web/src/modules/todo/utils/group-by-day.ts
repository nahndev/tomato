import type { Todo } from "../todo.types";
import { formatDay } from "./format-start-at";

export interface TodoDayGroup {
  label: string;
  todos: Todo[];
}

// Keeps the input order; `todos` must be sorted by completion time.
export function groupByCompletedDay(todos: Todo[], now = new Date()): TodoDayGroup[] {
  const groups: TodoDayGroup[] = [];
  for (const todo of todos) {
    const label = formatDay(new Date(todo.completedAt ?? todo.createdAt), now);
    const last = groups.at(-1);
    if (last?.label === label) last.todos.push(todo);
    else groups.push({ label, todos: [todo] });
  }
  return groups;
}
