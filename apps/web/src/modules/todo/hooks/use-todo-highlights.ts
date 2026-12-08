"use client";

import type { Todo } from "../todo.types";
import { findTodoHighlights } from "../utils/find-todo-highlights";
import { useNow } from "./use-now";

export function useTodoHighlights(todos: Todo[]) {
  const startTimes = todos
    .filter((todo) => !todo.completedAt && todo.startAt)
    .map((todo) => new Date(todo.startAt as string));
  return findTodoHighlights(todos, useNow(startTimes));
}
