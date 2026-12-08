import { MS_PER_DAY } from "../todo.constants";
import { startOfDay } from "./date-range";

const RELATIVE_DAYS: Record<number, string> = { [-1]: "Yesterday", 0: "Today", 1: "Tomorrow" };

export function formatDay(date: Date, now = new Date()) {
  const dayDiff = Math.round((startOfDay(date).getTime() - startOfDay(now).getTime()) / MS_PER_DAY);
  return (
    RELATIVE_DAYS[dayDiff] ??
    date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
    })
  );
}

export function formatStartAt(startAt: Date, now = new Date()) {
  const time = startAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `${formatDay(startAt, now)} ${time}`;
}
