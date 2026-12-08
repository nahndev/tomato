import type { DateInput } from "./relative-time.types";

export function toDate(value: DateInput) {
  return value ? new Date(value) : null;
}
