"use client";

import { useTodoHighlights } from "../hooks/use-todo-highlights";
import { useTodos } from "../hooks/use-todos";
import { addDays, toRange } from "../utils/date-range";
import { TodoBoard } from "./todo-board";
import { TodoQuickAdd } from "./todo-quick-add";

interface TodoDailyProps {
  departmentId: string;
  ownerId: string;
  today: Date;
  /** Whether the todos are the current user's: only then can they be added, changed or deleted. */
  isOwner: boolean;
}

export function TodoDaily({ departmentId, ownerId, today, isOwner }: TodoDailyProps) {
  const { todos, isLoading, hasError, add, edit, setCompleted, remove } = useTodos(
    departmentId,
    toRange(today, addDays(today, 1)),
    ownerId,
  );
  const highlights = useTodoHighlights(todos);

  return (
    <div className="flex flex-col gap-6">
      {isOwner && <TodoQuickAdd onAdd={add} />}
      <TodoBoard
        todos={todos}
        isLoading={isLoading}
        hasError={hasError}
        emptyMessage="No todos yet."
        highlights={highlights}
        {...(isOwner && { onToggle: setCompleted, onDelete: remove, onEdit: edit })}
      />
    </div>
  );
}
