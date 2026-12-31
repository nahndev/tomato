export const PermissionResource = {
  DOCUMENT: 'document',
  USER: 'user',
} as const;
export type PermissionResource = (typeof PermissionResource)[keyof typeof PermissionResource];

export const PERMISSION_RESOURCE_ALL = 'all';

const UUID_PATTERN = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';

export const PERMISSION_RESOURCE_ID_PATTERN = new RegExp(`^(${PERMISSION_RESOURCE_ALL}|${UUID_PATTERN})$`);
