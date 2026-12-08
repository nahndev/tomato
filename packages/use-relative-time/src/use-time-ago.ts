import type { DateInput } from "./relative-time.types";
import { toDate } from "./to-date";
import { useNow } from "./use-now";

// Largest first, with their size in seconds.
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["week", 7 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
];

const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function describeTimeAgo(date: Date, now: Date): string {
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return formatter.format(Math.trunc(seconds / size), unit);
  }
  return "just now";
}

// When the count of the current unit changes.
export function nextTimeAgoTick(date: Date, now: Date) {
  const distance = Math.abs(now.getTime() - date.getTime());
  const unitSize = (UNITS.find(([, size]) => distance >= size * 1000)?.[1] ?? 60) * 1000;
  const count = Math.floor(distance / unitSize);
  return date.getTime() <= now.getTime()
    ? date.getTime() + (count + 1) * unitSize
    : Math.max(now.getTime() + 1, date.getTime() - count * unitSize);
}

/** `just now`, `5 minutes ago`, `yesterday`, `in 2 hours`, …; refreshed when it changes. */
export function useTimeAgo(value: DateInput) {
  const date = toDate(value);
  const now = useNow((current) => (date ? nextTimeAgoTick(date, current) : null));
  return date && describeTimeAgo(date, now);
}
