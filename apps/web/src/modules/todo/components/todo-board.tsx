"use client";

import { DataState, toast } from "@tomato/ui";
import type { Todo, TodoDraft } from "../todo.types";
import type { TodoHighlights } from "../utils/find-todo-highlights";
import { TodoList } from "./todo-list";

interface TodoBoardProps {
  todos: Todo[];
  isLoading: boolean;
  hasError: boolean;
  emptyMessage: string;
  highlights: TodoHighlights;
  onToggle: (id: string, isCompleted: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onEdit: (id: string, draft: TodoDraft) => Promise<void>;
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
  async function handleEdit(id: string, draft: TodoDraft) {
    try {
      await onEdit(id, draft);
    } catch {
      toast.error("Could not save the todo");
    }
  }

  async function handleToggle(id: string, isCompleted: boolean) {
    try {
      await onToggle(id, isCompleted);
    } catch {
      toast.error("Could not update the todo");
    }
  }

  async function handleDelete(id: string) {
    try {
      await onDelete(id);
    } catch {
      toast.error("Could not delete the todo");
    }
  }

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
          onToggle={handleToggle}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
        <TodoList
          title="Completed"
          todos={todos.filter((todo) => todo.completedAt)}
          highlights={highlights}
          onToggle={handleToggle}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      </div>
    </DataState>
  );
}
