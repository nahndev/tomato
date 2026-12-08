import { addDays, startOfDay } from "./date-range";

export function findNextTick(times: Date[], now: Date) {
  const nextMidnight = addDays(startOfDay(now), 1).getTime();
  const upcoming = times.map((time) => time.getTime()).filter((time) => time > now.getTime());
  return new Date(Math.min(nextMidnight, ...upcoming));
}
