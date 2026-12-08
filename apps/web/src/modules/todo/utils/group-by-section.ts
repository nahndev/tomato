import { TodoSection } from "../todo.constants";
import type { Todo } from "../todo.types";
import { addDays, startOfDay } from "./date-range";
import { isPending } from "./is-pending";

export interface TodoSectionGroup {
  section: TodoSection;
  todos: Todo[];
}

function findSection(todo: Todo, now: Date): TodoSection | null {
  if (todo.completedAt) return null;
  if (isPending(todo, now)) return TodoSection.OVERDUE;
  if (todo.deadlineAt && new Date(todo.deadlineAt) >= addDays(startOfDay(now), 1)) return TodoSection.UPCOMING;
  return TodoSection.TODAY;
}

// Open todos only; keeps the input order and leaves out empty sections.
export function groupBySection(todos: Todo[], now = new Date()): TodoSectionGroup[] {
  return Object.values(TodoSection)
    .map((section) => ({ section, todos: todos.filter((todo) => findSection(todo, now) === section) }))
    .filter((group) => group.todos.length > 0);
}
