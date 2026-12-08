import type { Todo } from "../todo.types";

// Todos per owner id, each list in the given order.
export function groupByOwner(todos: Todo[]): Map<string, Todo[]> {
  const groups = new Map<string, Todo[]>();
  for (const todo of todos) groups.set(todo.ownerId, [...(groups.get(todo.ownerId) ?? []), todo]);
  return groups;
}
