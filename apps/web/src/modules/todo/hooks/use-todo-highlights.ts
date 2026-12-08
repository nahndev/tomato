"use client";

import type { Todo } from "../todo.types";
import { findTodoHighlights, getOpenStartTimes } from "../utils/find-todo-highlights";
import { useNow } from "./use-now";

export function useTodoHighlights(todos: Todo[]) {
  return findTodoHighlights(todos, useNow(getOpenStartTimes(todos)));
}
