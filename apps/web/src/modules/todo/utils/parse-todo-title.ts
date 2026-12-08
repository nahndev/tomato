import type { TodoDraft } from "../todo.types";

export type ParsedTodoTitle = {
  title: string;
  deadlineAt: Date | null;
};

const DAY_OFFSET = { today: 0, tomorrow: 1, yesterday: -1 } as const;

type TimeWord = keyof typeof DAY_OFFSET | "now";

const START = "(?<![\\p{L}\\p{N}/:])";
const END = "(?![\\p{L}\\p{N}/:])";
const CONNECTOR = "(?:(?:at|on|by)\\s+)?";

const DATE_PATTERN = new RegExp(`${START}${CONNECTOR}(\\d{1,2})[/-](\\d{1,2})(?:[/-](\\d{4}|\\d{2}))?${END}`, "iu");
const TIME_PATTERN = new RegExp(`${START}${CONNECTOR}(\\d{1,2})(?=:|\\s*(?:am|pm))(?::(\\d{2}))?\\s*(am|pm)?${END}`, "iu");
const WORD_PATTERN = new RegExp(`${START}(today|tomorrow|yesterday|now)${END}`, "iu");

function parseDate(match: RegExpExecArray, now: Date) {
  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = match[3] ? Number(match[3].padStart(4, "20")) : now.getFullYear();
  const date = new Date(year, month, day);
  const isValid = date.getFullYear() === year && date.getMonth() === month && date.getDate() === day;
  return isValid ? date : null;
}

function parseTime(match: RegExpExecArray) {
  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const meridiem = match[3]?.toLowerCase();

  if (meridiem && (hours < 1 || hours > 12)) return null;
  if (meridiem === "pm" && hours < 12) hours += 12;
  if (meridiem === "am" && hours === 12) hours = 0;

  return hours < 24 && minutes < 60 ? { hours, minutes } : null;
}

export type TimeToken = {
  start: number;
  end: number;
};

function scanTodoTitle(input: string, now: Date) {
  let rest = input;
  const tokens: TimeToken[] = [];

  const take = <T>(pattern: RegExp, read: (match: RegExpExecArray) => T | null) => {
    const match = pattern.exec(rest);
    const value = match && read(match);
    if (!match || value === null) return null;

    const end = match.index + match[0].length;
    tokens.push({ start: match.index, end });
    rest = `${rest.slice(0, match.index)}${" ".repeat(match[0].length)}${rest.slice(end)}`;
    return value;
  };

  const date = take(DATE_PATTERN, (match) => parseDate(match, now));
  const time = take(TIME_PATTERN, parseTime);
  const word = take(WORD_PATTERN, (match) => match[1].toLowerCase() as TimeWord);

  return { date, time, word, rest, tokens: tokens.sort((a, b) => a.start - b.start) };
}

export function findTimeTokens(input: string, now = new Date()) {
  return scanTodoTitle(input, now).tokens;
}

export function parseTodoTitle(input: string, now = new Date()): ParsedTodoTitle {
  const { date, time, word, rest, tokens } = scanTodoTitle(input, now);
  const title = rest.replace(/\s+/g, " ").trim();
  if (tokens.length === 0 || !title) {
    return { title: input.trim(), deadlineAt: null };
  }

  const deadlineAt = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (date) {
    deadlineAt.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  } else if (word && word !== "now") {
    deadlineAt.setDate(deadlineAt.getDate() + DAY_OFFSET[word]);
  }

  const { hours, minutes } = time ?? { hours: now.getHours(), minutes: now.getMinutes() };
  deadlineAt.setHours(hours, minutes);

  return { title, deadlineAt };
}

export function toTodoDraft(input: string, now = new Date()): TodoDraft {
  return { raw: input.replace(/\s+/g, " ").trim(), ...parseTodoTitle(input, now) };
}
