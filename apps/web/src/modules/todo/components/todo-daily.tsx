"use client";

import { useTodoHighlights } from "../hooks/use-todo-highlights";
import { useTodos } from "../hooks/use-todos";
import { addDays, toRange } from "../utils/date-range";
import { TodoBoard } from "./todo-board";
import { TodoQuickAdd } from "./todo-quick-add";

interface TodoDailyProps {
  departmentId: string;
  today: Date;
}

export function TodoDaily({ departmentId, today }: TodoDailyProps) {
  const { todos, isLoading, hasError, add, edit, setCompleted, remove } = useTodos(
    departmentId,
    toRange(today, addDays(today, 1)),
  );
  const highlights = useTodoHighlights(todos);

  return (
    <div className="flex flex-col gap-6">
      <TodoQuickAdd onAdd={add} />
      <TodoBoard
        todos={todos}
        isLoading={isLoading}
        hasError={hasError}
        emptyMessage="No todos yet."
        highlights={highlights}
        onToggle={setCompleted}
        onDelete={remove}
        onEdit={edit}
      />
    </div>
  );
}
