export const PermissionResource = {
  DOCUMENT: 'document',
  USER: 'user',
} as const;
export type PermissionResource = (typeof PermissionResource)[keyof typeof PermissionResource];

export const PERMISSION_RESOURCE_ALL = 'all';
