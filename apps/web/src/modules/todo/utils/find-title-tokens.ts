import { normalizeTodoTagName } from "@tomato/protocol";
import { findTimeTokens } from "@tomato/time-parser";
import { TitleTokenKind } from "../todo.constants";

const TAG_PATTERN = /(?<![\p{L}\p{N}])#([\p{L}\p{N}_-]+)/gu;

interface TextRange {
  start: number;
  end: number;
}

export interface TagToken extends TextRange {
  kind: typeof TitleTokenKind.TAG;
  /** Normalized by `normalizeTodoTagName`. */
  name: string;
}

export interface TimeToken extends TextRange {
  kind: typeof TitleTokenKind.TIME;
}

export type TitleToken = TagToken | TimeToken;

export function blankRanges(text: string, ranges: TextRange[]) {
  return ranges.reduce((rest, { start, end }) => `${rest.slice(0, start)}${" ".repeat(end - start)}${rest.slice(end)}`, text);
}

export function findTagTokens(text: string): TagToken[] {
  return [...text.matchAll(TAG_PATTERN)].flatMap((match) => {
    const name = normalizeTodoTagName(match[1]);
    return name ? [{ kind: TitleTokenKind.TAG, start: match.index, end: match.index + match[0].length, name }] : [];
  });
}

// Tags are blanked before the time info is read, so `#today` stays a tag.
export function findTitleTokens(text: string, now = new Date()): TitleToken[] {
  const tags = findTagTokens(text);
  const times = findTimeTokens(blankRanges(text, tags), now).map(
    ({ start, end }): TimeToken => ({ kind: TitleTokenKind.TIME, start, end }),
  );
  return [...tags, ...times].sort((a, b) => a.start - b.start);
}
