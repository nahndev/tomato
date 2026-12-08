"use client";

import { DataState } from "@tomato/ui";
import type { Todo, TodoDraft } from "../todo.types";
import type { TodoHighlights } from "../utils/find-todo-highlights";
import { withErrorToast } from "../utils/with-error-toast";
import { TodoList } from "./todo-list";

interface TodoBoardProps {
  todos: Todo[];
  isLoading: boolean;
  hasError: boolean;
  emptyMessage: string;
  highlights: TodoHighlights;
  /** Without the handlers the todos are read-only (those of another user). */
  onToggle?: (id: string, isCompleted: boolean) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onEdit?: (id: string, draft: TodoDraft) => Promise<void>;
}

export function TodoBoard({
  todos,
  isLoading,
  hasError,
  emptyMessage,
  highlights,
  onToggle,
  onDelete,
  onEdit,
}: TodoBoardProps) {
  const handlers = {
    onToggle: onToggle && withErrorToast(onToggle, "Could not update the todo"),
    onDelete: onDelete && withErrorToast(onDelete, "Could not delete the todo"),
    onEdit: onEdit && withErrorToast(onEdit, "Could not save the todo"),
  };

  return (
    <DataState
      isLoading={isLoading}
      hasError={hasError}
      isEmpty={todos.length === 0}
      errorMessage="Could not load the todos."
      emptyMessage={emptyMessage}
    >
      <div className="flex flex-col gap-6">
        <TodoList
          title="To do"
          todos={todos.filter((todo) => !todo.completedAt)}
          highlights={highlights}
          {...handlers}
        />
        <TodoList
          title="Completed"
          todos={todos.filter((todo) => todo.completedAt)}
          highlights={highlights}
          {...handlers}
        />
      </div>
    </DataState>
  );
}
