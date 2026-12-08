"use client";

import { Toaster } from "@tomato/ui";
import { useNow } from "../hooks/use-now";
import { useTodoHighlights } from "../hooks/use-todo-highlights";
import { useTodos } from "../hooks/use-todos";
import { addDays, startOfDay, toRange } from "../utils/date-range";
import { TodoBoard } from "./todo-board";
import { TodoQuickAdd } from "./todo-quick-add";

export function TodoDaily({ departmentId }: { departmentId: string }) {
  const today = startOfDay(useNow());
  const { todos, isLoading, hasError, add, setCompleted, remove } = useTodos(
    departmentId,
    toRange(today, addDays(today, 1)),
  );
  const highlights = useTodoHighlights(todos);

  return (
    <div className="flex w-full max-w-3xl flex-1 flex-col gap-6">
      <TodoQuickAdd onAdd={add} />
      <TodoBoard
        todos={todos}
        isLoading={isLoading}
        hasError={hasError}
        emptyMessage="No todos yet."
        highlights={highlights}
        onToggle={setCompleted}
        onDelete={remove}
      />
      <Toaster />
    </div>
  );
}
