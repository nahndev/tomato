"use client";

import { DataState, Spinner, Typography } from "@tomato/ui";
import { useRelativeDay } from "@tomato/use-relative-time";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { useTodoHistory } from "../hooks/use-todo-history";
import { startOfDay } from "../utils/date-range";
import { groupByCompletedDay } from "../utils/group-by-day";
import type { Todo, TodoHandlers } from "../todo.types";
import { withErrorToast } from "../utils/with-error-toast";
import { TodoSection } from "./todo-section";

function TodoHistoryDay({ day, ...props }: { day: Date; todos: Todo[]; now: Date } & TodoHandlers) {
  return <TodoSection title={useRelativeDay(day) ?? ""} {...props} />;
}

interface TodoHistoryProps {
  departmentId: string;
  ownerId: string;
  /** Todos completed today, latest first, shown before the older ones. */
  doneToday: Todo[];
  now: Date;
  /** Whether the todos are the current user's: only then can they be reopened or deleted. */
  isOwner: boolean;
}

export function TodoHistory({ departmentId, ownerId, doneToday, now, isOwner }: TodoHistoryProps) {
  const today = startOfDay(now);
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
    <section className="flex flex-col gap-2">
      <Typography as="h2" className="px-1 text-sm font-medium">
        History <Typography className="font-normal text-muted-foreground">· {total + doneToday.length}</Typography>
      </Typography>
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-card [&>p]:p-4">
        <DataState
          isLoading={isLoading}
          hasError={hasError}
          isEmpty={todos.length === 0 && doneToday.length === 0}
          errorMessage="Could not load the history."
          emptyMessage="No completed todos yet."
        >
          {groupByCompletedDay([...doneToday, ...todos]).map(({ day, todos: dayTodos }) => (
            <TodoHistoryDay key={day.getTime()} day={day} todos={dayTodos} now={now} {...handlers} />
          ))}
          <div ref={ref} className="flex min-h-px justify-center text-muted-foreground">
            {isFetchingNextPage && <Spinner className="my-4" />}
          </div>
        </DataState>
      </div>
    </section>
  );
}
