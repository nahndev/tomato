import type { Todo } from "../todo.types";

export function isPending(todo: Todo, now = new Date()) {
  return !todo.completedAt && todo.deadlineAt !== null && new Date(todo.deadlineAt).getTime() < now.getTime();
}
