export const RoleStatus = {
  ACTIVE: "active",
  INACTIVE: "inactive",
} as const;
export type RoleStatus = (typeof RoleStatus)[keyof typeof RoleStatus];

export const ROLE_DESCRIPTION_MAX_LENGTH = 500;

export const ROLE_LIST_PAGE_SIZE = 100;
export const ROLE_AUTO_SAVE_DELAY = 800;
export const ROLE_DRAWER_WIDTH = 720;

export const ROLE_COLOR_PRESETS = [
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
