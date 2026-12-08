import type { DateInput } from "./relative-time.types";
import { toDate } from "./to-date";
import { useNow } from "./use-now";

const MS_PER_MINUTE = 60_000;

export function formatLate(since: Date, now: Date) {
  const minutes = Math.max(1, Math.floor((now.getTime() - since.getTime()) / MS_PER_MINUTE));
  if (minutes < 60) return `${minutes} min late`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h late`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} late`;
}

// When `since` passes, then each whole minute after it.
export function nextLateTick(since: Date, now: Date) {
  const elapsed = now.getTime() - since.getTime();
  if (elapsed < 0) return since.getTime();
  return since.getTime() + (Math.floor(elapsed / MS_PER_MINUTE) + 1) * MS_PER_MINUTE;
}

/** How long ago `since` passed: `2 min late`, `3 h late`, `1 day late` (at least 1 minute); refreshed each minute. */
export function useLate(since: DateInput) {
  const date = toDate(since);
  const now = useNow((current) => (date ? nextLateTick(date, current) : null));
  return date && formatLate(date, now);
}
