import { parseTimeText } from "@tomato/time-parser";
import type { TodoDraft } from "../todo.types";
import { blankRanges, findTagTokens } from "./find-title-tokens";

export type ParsedTodoTitle = {
  title: string;
  deadlineAt: Date | null;
};

// Tags stay in the title; only the time info is removed.
export function parseTodoTitle(input: string, now = new Date()): ParsedTodoTitle {
  const { date, tokens } = parseTimeText(blankRanges(input, findTagTokens(input)), now);
  const title = blankRanges(input, tokens).replace(/\s+/g, " ").trim();
  return date && title ? { title, deadlineAt: date } : { title: input.trim(), deadlineAt: null };
}

export function toTodoDraft(input: string, now = new Date()): TodoDraft {
  return { raw: input.replace(/\s+/g, " ").trim(), ...parseTodoTitle(input, now) };
}
