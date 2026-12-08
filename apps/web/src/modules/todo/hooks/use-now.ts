"use client";

import { useEffect, useState } from "react";
import { findNextTick } from "../utils/find-next-tick";

// Current time, refreshed when one of `times` passes and at midnight.
export function useNow(times: Date[] = []) {
  const [now, setNow] = useState(() => new Date());
  const nextTick = findNextTick(times, now).getTime();

  useEffect(() => {
    // +1 ms so the refreshed `now` is strictly after the tick.
    const timeout = setTimeout(() => setNow(new Date()), Math.max(0, nextTick - Date.now()) + 1);
    return () => clearTimeout(timeout);
  }, [nextTick]);

  return now;
}
