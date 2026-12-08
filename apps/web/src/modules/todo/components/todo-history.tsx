"use client";

import { Button, Toaster, Typography } from "@tomato/ui";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { useNow } from "../hooks/use-now";
import { useTodos } from "../hooks/use-todos";
import { addWeeks, formatWeek, startOfWeek, toRange } from "../utils/date-range";
import { NO_HIGHLIGHTS } from "../utils/find-todo-highlights";
import { TodoBoard } from "./todo-board";

export function TodoHistory({ departmentId }: { departmentId: string }) {
  const currentWeek = startOfWeek(useNow());
  const [weekStart, setWeekStart] = useState(currentWeek);
  const isCurrentWeek = weekStart.getTime() === currentWeek.getTime();
  const { todos, isLoading, hasError, setCompleted, remove } = useTodos(
    departmentId,
    toRange(weekStart, addWeeks(weekStart, 1)),
  );

  return (
    <div className="flex w-full max-w-3xl flex-1 flex-col gap-6">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => setWeekStart((week) => addWeeks(week, -1))}
          aria-label="Previous week"
        >
          <ChevronLeftIcon className="size-4" />
        </Button>
        <Typography className="min-w-44 text-center text-sm font-medium tabular-nums">
          {formatWeek(weekStart)}
        </Typography>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => setWeekStart((week) => addWeeks(week, 1))}
          aria-label="Next week"
        >
          <ChevronRightIcon className="size-4" />
        </Button>
        {!isCurrentWeek && (
          <Button variant="ghost" size="sm" onClick={() => setWeekStart(currentWeek)}>
            <Typography>This week</Typography>
          </Button>
        )}
      </div>
      <TodoBoard
        todos={todos}
        isLoading={isLoading}
        hasError={hasError}
        emptyMessage="No todos this week."
        highlights={NO_HIGHLIGHTS}
        onToggle={setCompleted}
        onDelete={remove}
      />
      <Toaster />
    </div>
  );
}
