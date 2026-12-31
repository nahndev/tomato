import {
  FileArchiveIcon,
  FileIcon,
  FileImageIcon,
  FileMusicIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FileVideoCameraIcon,
  FileXIcon,
} from "lucide-react";

export const GroupType = {
  USER: "user",
  DEPARTMENT: "department",
} as const;
export type GroupType = (typeof GroupType)[keyof typeof GroupType];

export const STORAGE_FILE_MAX_SIZE = 20 * 1024 * 1024;

export const ImageVariant = {
  SMALL: "small",
  MEDIUM: "medium",
} as const;
export type ImageVariant = (typeof ImageVariant)[keyof typeof ImageVariant];

export const FileBrowserItemType = {
  FILE: "file",
  FOLDER: "folder",
} as const;
export type FileBrowserItemType =
  (typeof FileBrowserItemType)[keyof typeof FileBrowserItemType];

export const GROUPS_PAGE_SIZE = 100;
export const FILES_CHUNK_SIZE = 100;
export const ROOT_DROP_TARGET_ID = "file-browser-root";
export const DRAG_ACTIVATOR_ATTRIBUTE = "data-drag-activator";
export const DRAG_ACTIVATOR_PROPS = { [DRAG_ACTIVATOR_ATTRIBUTE]: "" };

export const FILE_KINDS = [
  { pattern: /^image\//, icon: FileImageIcon, colorClassName: "text-accent" },
  { pattern: /^video\//, icon: FileVideoCameraIcon, colorClassName: "text-warning" },
  { pattern: /^audio\//, icon: FileMusicIcon, colorClassName: "text-warning" },
  { pattern: /sheet|excel|csv/, icon: FileSpreadsheetIcon, colorClassName: "text-success" },
  { pattern: /zip|compressed|tar|rar/, icon: FileArchiveIcon, colorClassName: "text-warning" },
  { pattern: /pdf/, icon: FileTextIcon, colorClassName: "text-danger" },
  { pattern: /^text\/|document|msword/, icon: FileTextIcon, colorClassName: "text-info" },
];

export const DEFAULT_FILE_KIND = { icon: FileIcon, colorClassName: "text-muted-foreground" };

export const UNAVAILABLE_FILE_KIND = { icon: FileXIcon, colorClassName: "text-muted-foreground" };
