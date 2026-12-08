export const TODO_TITLE_MAX_LENGTH = 500;
export const TODO_HISTORY_PAGE_SIZE = 20;
/** Sidebar item of the board of every user, next to one item per user id. */
export const TODO_EVERYONE_ITEM = "everyone";
/** Keyboard shortcut of the "New todo" button. */
export const TODO_NEW_SHORTCUT = "n";

export const TodoSection = {
  OVERDUE: "overdue",
  TODAY: "today",
  UPCOMING: "upcoming",
} as const;
export type TodoSection = (typeof TodoSection)[keyof typeof TodoSection];
