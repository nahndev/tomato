"use client";

import { DataState, Spinner, Typography } from "@tomato/ui";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { useTodoHistory } from "../hooks/use-todo-history";
import { NO_HIGHLIGHTS } from "../utils/find-todo-highlights";
import { groupByCompletedDay } from "../utils/group-by-day";
import { withErrorToast } from "../utils/with-error-toast";
import { TodoList } from "./todo-list";

interface TodoHistoryProps {
  departmentId: string;
  ownerId: string;
  today: Date;
  /** Whether the todos are the current user's: only then can they be reopened or deleted. */
  isOwner: boolean;
}

export function TodoHistory({ departmentId, ownerId, today, isOwner }: TodoHistoryProps) {
  const { todos, total, isLoading, hasError, hasNextPage, isFetchingNextPage, fetchNextPage, setCompleted, remove } =
    useTodoHistory(departmentId, today.toISOString(), ownerId);
  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handlers = isOwner
    ? {
        onToggle: withErrorToast(setCompleted, "Could not update the todo"),
        onDelete: withErrorToast(remove, "Could not delete the todo"),
      }
    : {};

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
              {...handlers}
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
