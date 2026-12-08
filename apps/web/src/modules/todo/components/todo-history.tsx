"use client";

import { DataState, Spinner, toast, Typography } from "@tomato/ui";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { useTodoHistory } from "../hooks/use-todo-history";
import { NO_HIGHLIGHTS } from "../utils/find-todo-highlights";
import { groupByCompletedDay } from "../utils/group-by-day";
import { TodoList } from "./todo-list";

interface TodoHistoryProps {
  departmentId: string;
  today: Date;
}

export function TodoHistory({ departmentId, today }: TodoHistoryProps) {
  const { todos, total, isLoading, hasError, hasNextPage, isFetchingNextPage, fetchNextPage, setCompleted, remove } =
    useTodoHistory(departmentId, today.toISOString());
  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  async function handleToggle(id: string, isCompleted: boolean) {
    try {
      await setCompleted(id, isCompleted);
    } catch {
      toast.error("Could not update the todo");
    }
  }

  async function handleDelete(id: string) {
    try {
      await remove(id);
    } catch {
      toast.error("Could not delete the todo");
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <Typography as="h2" className="text-sm font-medium">
        History ({total})
      </Typography>
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        isEmpty={todos.length === 0}
        errorMessage="Could not load the history."
        emptyMessage="No completed todos before today."
      >
        <div className="flex flex-col gap-6">
          {groupByCompletedDay(todos, today).map(({ label, todos: dayTodos }) => (
            <TodoList
              key={label}
              title={label}
              todos={dayTodos}
              highlights={NO_HIGHLIGHTS}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </div>
        <div ref={ref} className="flex justify-center py-4 text-muted-foreground">
          {isFetchingNextPage && <Spinner />}
        </div>
      </DataState>
    </section>
  );
}
