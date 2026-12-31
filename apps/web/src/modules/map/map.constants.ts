import type { UserFilePickerOptions } from "@/modules/file";
import { STORAGE_FILE_MAX_SIZE } from "@/shared/constants/storage.constants";

export const MAP_IMAGE_MAX_SIZE = STORAGE_FILE_MAX_SIZE;

/** Frame of maps saved without one; layers are ratios of the frame. */
export const MAP_FRAME_DEFAULT_SIZE = { width: 1920, height: 1080 } as const;

export const MapLayerType = {
  IMAGE: "image",
  PIN: "pin",
  ZONE: "zone",
  TEXT: "text",
  ARROW: "arrow",
} as const;
export type MapLayerType = (typeof MapLayerType)[keyof typeof MapLayerType];

export const ImageMimeType = {
  PNG: "image/png",
  JPEG: "image/jpeg",
  WEBP: "image/webp",
} as const;
export type ImageMimeType = (typeof ImageMimeType)[keyof typeof ImageMimeType];

export const MAP_LIST_PAGE_SIZE = 100;
export const MAP_NAME_MAX_LENGTH = 100;
export const MAP_SAVE_DELAY = 500;

export const MAP_IMAGE_PICKER_OPTIONS: UserFilePickerOptions = {
  accept: Object.fromEntries(
    Object.values(ImageMimeType).map((mimeType) => [mimeType, []]),
  ),
  maxSize: MAP_IMAGE_MAX_SIZE,
  multiple: false,
};
