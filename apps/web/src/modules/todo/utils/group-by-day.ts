import type { Todo } from "../todo.types";
import { startOfDay } from "./date-range";

export interface TodoDayGroup {
  day: Date;
  todos: Todo[];
}

// Keeps the input order; `todos` must be sorted by completion time.
export function groupByCompletedDay(todos: Todo[]): TodoDayGroup[] {
  const groups: TodoDayGroup[] = [];
  for (const todo of todos) {
    const day = startOfDay(new Date(todo.completedAt ?? todo.createdAt));
    const last = groups.at(-1);
    if (last?.day.getTime() === day.getTime()) last.todos.push(todo);
    else groups.push({ day, todos: [todo] });
  }
  return groups;
}
