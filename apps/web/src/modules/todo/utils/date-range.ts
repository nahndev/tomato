import type { TodoRange } from "../todo.types";

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function toRange(from: Date, to: Date): TodoRange {
  return { from: from.toISOString(), to: to.toISOString() };
}
