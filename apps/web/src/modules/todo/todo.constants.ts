export const TODO_TITLE_MAX_LENGTH = 500;
export const TODO_HISTORY_PAGE_SIZE = 20;
/** Tab value of the board of every user, next to one tab per user id. */
export const TODO_EVERYONE_TAB = "everyone";
/** Keyboard shortcut of the "New todo" button. */
export const TODO_NEW_SHORTCUT = "n";

export const TodoSection = {
  OVERDUE: "overdue",
  TODAY: "today",
  UPCOMING: "upcoming",
} as const;
export type TodoSection = (typeof TodoSection)[keyof typeof TodoSection];
