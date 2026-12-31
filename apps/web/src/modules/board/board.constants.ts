import { WidgetType } from "@/shared/constants/template.constants";
import type { ColumnSize } from "./board.types";

export const DisplayBucket = {
  ENTITY: "entity",
  DATE: "date",
  TEXT: "text",
} as const;
export type DisplayBucket = (typeof DisplayBucket)[keyof typeof DisplayBucket];

export const BoardView = {
  TABLE: "table",
  AGENDA: "agenda",
} as const;
export type BoardView = (typeof BoardView)[keyof typeof BoardView];

/** A widget of these types can give its value as the title of the submission (`isSubmissionTitle`). */
export const SUBMISSION_TITLE_WIDGET_TYPES: readonly WidgetType[] = [
  WidgetType.TEXT,
  WidgetType.TEXT_AREA,
  WidgetType.NUMBER,
  WidgetType.DATE,
  WidgetType.DATETIME,
  WidgetType.TIME,
  WidgetType.SELECT,
  WidgetType.CHECKBOX,
  WidgetType.RADIO,
];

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
