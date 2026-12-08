import { useEffect, useState } from "react";

// Longest delay `setTimeout` accepts (about 24.8 days).
const MAX_TIMEOUT = 2 ** 31 - 1;

/** Current time, refreshed at the timestamp `getNextTick` returns (never, for `null`). */
export function useNow(getNextTick: (now: Date) => number | null) {
  const [now, setNow] = useState(() => new Date());
  const nextTick = getNextTick(now);

  useEffect(() => {
    if (nextTick === null) return;
    // +1 ms so the refreshed `now` is strictly after the tick.
    const delay = Math.min(MAX_TIMEOUT, Math.max(0, nextTick - Date.now()) + 1);
    const timeout = setTimeout(() => setNow(new Date()), delay);
    return () => clearTimeout(timeout);
  }, [nextTick]);

  return now;
}
