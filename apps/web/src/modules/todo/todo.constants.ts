export const TODO_TITLE_MAX_LENGTH = 500;
export const TODO_HISTORY_PAGE_SIZE = 20;
/** Sidebar item of the board of every user, next to one item per user id. */
export const TODO_EVERYONE_ITEM = "everyone";
/** Keyboard shortcut that opens the quick add of the current user. */
export const TODO_NEW_SHORTCUT = "n";

export const TitleTokenKind = {
  TIME: "time",
  TAG: "tag",
} as const;
export type TitleTokenKind = (typeof TitleTokenKind)[keyof typeof TitleTokenKind];

export const TodoSection = {
  OVERDUE: "overdue",
  TODAY: "today",
  UPCOMING: "upcoming",
} as const;
export type TodoSection = (typeof TodoSection)[keyof typeof TodoSection];

export const TODO_TAG_COLOR_PRESETS = [
  "#64748b",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#d946ef",
  "#ec4899",
] as const;
export const TODO_TAG_AUTO_SAVE_DELAY = 500;
