import type { Todo } from "../todo.types";

export function isPending(todo: Todo, now = new Date()) {
  return !todo.completedAt && todo.startAt !== null && new Date(todo.startAt).getTime() < now.getTime();
}
