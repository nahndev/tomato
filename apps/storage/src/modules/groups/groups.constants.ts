export const GroupType = {
  USER: 'user',
  DEPARTMENT: 'department',
} as const;
export type GroupType = (typeof GroupType)[keyof typeof GroupType];

export const GROUP_LIMIT_MAX_DEPTH = 5;
