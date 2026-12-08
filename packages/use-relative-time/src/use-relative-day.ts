import type { DateInput } from "./relative-time.types";
import { toDate } from "./to-date";
import { useNow } from "./use-now";

const MS_PER_DAY = 86_400_000;
const RELATIVE_DAYS: Record<number, string> = { [-1]: "Yesterday", 0: "Today", 1: "Tomorrow" };

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function nextMidnight(now: Date) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
}

export function formatDay(date: Date, now: Date) {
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

export function formatDayTime(date: Date, now: Date) {
  const time = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `${formatDay(date, now)} ${time}`;
}

function useToday(date: Date | null) {
  return useNow((current) => (date ? nextMidnight(current) : null));
}

/** `Today`, `Tomorrow`, `Yesterday`, else `dd/mm` (`dd/mm/yyyy` in another year); refreshed at midnight. */
export function useRelativeDay(value: DateInput) {
  const date = toDate(value);
  const now = useToday(date);
  return date && formatDay(date, now);
}

/** `Today 09:30`, `Tomorrow 14:00`, `22/12 10:00`; refreshed at midnight. */
export function useRelativeDayTime(value: DateInput) {
  const date = toDate(value);
  const now = useToday(date);
  return date && formatDayTime(date, now);
}
