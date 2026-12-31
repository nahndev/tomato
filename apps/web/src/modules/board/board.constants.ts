import type { ColumnSize } from "./board.types";

export const BOARD_LIST_PAGE_SIZE = 100;

export const BoardListColumn = {
  NAME: "name",
  TEMPLATES: "templates",
  UPDATED: "updated",
} as const;
export type BoardListColumn = (typeof BoardListColumn)[keyof typeof BoardListColumn];

export const SUBMISSION_LIST_PAGE_SIZE = 100;
export const SUBMISSION_TITLE_MAX_LENGTH = 200;

export const DEFAULT_COLUMN_SIZE: ColumnSize = { width: 300 };
export const DAYS_PER_WEEK = 7;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const AGENDA_MIN_LANES = 3;
export const MAX_VISIBLE_ASSIGNEES = 3;
