"use client";

import { Toaster } from "@tomato/ui";
import { useNow } from "../hooks/use-now";
import { startOfDay } from "../utils/date-range";
import { TodoDaily } from "./todo-daily";
import { TodoHistory } from "./todo-history";

export function TodoPage({ departmentId }: { departmentId: string }) {
  const today = startOfDay(useNow());

  return (
    <div className="flex w-full max-w-3xl flex-1 flex-col gap-8">
      <TodoDaily departmentId={departmentId} today={today} />
      <TodoHistory departmentId={departmentId} today={today} />
      <Toaster />
    </div>
  );
}
