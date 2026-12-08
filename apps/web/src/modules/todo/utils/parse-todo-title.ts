import { parseTimeText } from "@tomato/time-parser";
import type { TodoDraft } from "../todo.types";

export type ParsedTodoTitle = {
  title: string;
  deadlineAt: Date | null;
};

export function parseTodoTitle(input: string, now = new Date()): ParsedTodoTitle {
  const { text, date } = parseTimeText(input, now);
  return date && text ? { title: text, deadlineAt: date } : { title: input.trim(), deadlineAt: null };
}

export function toTodoDraft(input: string, now = new Date()): TodoDraft {
  return { raw: input.replace(/\s+/g, " ").trim(), ...parseTodoTitle(input, now) };
}
