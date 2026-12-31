import type { UserFilePickerOptions } from "@/modules/file";

export const AvatarMimeType = {
  PNG: "image/png",
  JPEG: "image/jpeg",
  WEBP: "image/webp",
} as const;
export type AvatarMimeType = (typeof AvatarMimeType)[keyof typeof AvatarMimeType];

export const AVATAR_MAX_SIZE = 5 * 1024 * 1024;
export const USER_EID_MAX_LENGTH = 50;
export const USER_TEL_PATTERN = /^\+?[0-9][0-9 ()-]{2,31}$/;
export const USER_ADDRESS_MAX_COUNT = 10;
export const USER_ADDRESS_FIELD_MAX_LENGTH = 200;
export const USER_POSTAL_CODE_MAX_LENGTH = 20;

export const USER_LIST_PAGE_SIZE = 100;
export const USER_DETAIL_DRAWER_WIDTH = 880;
export const USER_AUTO_SAVE_DELAY = 800;
export const DEFAULT_USER_EMAIL_DOMAIN = "example.com";

export const AVATAR_PICKER_OPTIONS: UserFilePickerOptions = {
  accept: Object.fromEntries(
    Object.values(AvatarMimeType).map((mimeType) => [mimeType, []]),
  ),
  maxSize: AVATAR_MAX_SIZE,
  multiple: false,
};

export const UserColumn = {
  NAME: "name",
  EMAIL: "email",
  TEL: "tel",
  ROLES: "roles",
  JOBS: "jobs",
} as const;
export type UserColumn = (typeof UserColumn)[keyof typeof UserColumn];
