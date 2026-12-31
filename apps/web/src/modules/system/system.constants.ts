import type { LucideIcon } from "lucide-react";
import {
  AwardIcon,
  BadgeCheckIcon,
  BookIcon,
  BriefcaseIcon,
  Building2Icon,
  CalendarDaysIcon,
  ClipboardPenIcon,
  FileTextIcon,
  GraduationCapIcon,
  KeyRoundIcon,
  LibraryIcon,
  ListTodoIcon,
  MapIcon,
  SettingsIcon,
  ShieldIcon,
  SquareKanbanIcon,
  TableIcon,
  UsersIcon,
} from "lucide-react";

export const NavIcon = {
  AWARD: "award",
  BADGE_CHECK: "badge-check",
  BOOK: "book",
  BRIEFCASE: "briefcase",
  BUILDING: "building-2",
  CALENDAR_DAYS: "calendar-days",
  CLIPBOARD_PEN: "clipboard-pen",
  FILE_TEXT: "file-text",
  GRADUATION_CAP: "graduation-cap",
  KEY_ROUND: "key-round",
  LIBRARY: "library",
  LIST_TODO: "list-todo",
  MAP: "map",
  SETTINGS: "settings",
  SHIELD: "shield",
  SQUARE_KANBAN: "square-kanban",
  TABLE: "table",
  USERS: "users",
} as const;
export type NavIcon = (typeof NavIcon)[keyof typeof NavIcon];

export const NAV_ICONS: Record<NavIcon, LucideIcon> = {
  [NavIcon.AWARD]: AwardIcon,
  [NavIcon.BADGE_CHECK]: BadgeCheckIcon,
  [NavIcon.BOOK]: BookIcon,
  [NavIcon.BRIEFCASE]: BriefcaseIcon,
  [NavIcon.BUILDING]: Building2Icon,
  [NavIcon.CALENDAR_DAYS]: CalendarDaysIcon,
  [NavIcon.CLIPBOARD_PEN]: ClipboardPenIcon,
  [NavIcon.FILE_TEXT]: FileTextIcon,
  [NavIcon.GRADUATION_CAP]: GraduationCapIcon,
  [NavIcon.KEY_ROUND]: KeyRoundIcon,
  [NavIcon.LIBRARY]: LibraryIcon,
  [NavIcon.LIST_TODO]: ListTodoIcon,
  [NavIcon.MAP]: MapIcon,
  [NavIcon.SETTINGS]: SettingsIcon,
  [NavIcon.SHIELD]: ShieldIcon,
  [NavIcon.SQUARE_KANBAN]: SquareKanbanIcon,
  [NavIcon.TABLE]: TableIcon,
  [NavIcon.USERS]: UsersIcon,
};

export interface SystemNavLink {
  label: string;
  href: string;
  icon: NavIcon;
}

export interface SystemNavGroup {
  label: string;
  href?: string;
  children: readonly SystemNavLink[];
}

export type SystemNavItem = SystemNavLink | SystemNavGroup;

export const SYSTEM_NAV_ITEMS: readonly SystemNavGroup[] = [
  {
    label: "Forms",
    children: [
      { label: "Boards", href: "/system/boards", icon: NavIcon.SQUARE_KANBAN },
      { label: "Templates", href: "/system/templates", icon: NavIcon.BOOK },
      { label: "Exams", href: "/exam", icon: NavIcon.GRADUATION_CAP },
    ],
  },
  {
    label: "Management",
    children: [
      { label: "Maps", href: "/system/maps", icon: NavIcon.MAP },
      { label: "Departments", href: "/system/departments", icon: NavIcon.BUILDING },
      { label: "Settings", href: "/system/settings", icon: NavIcon.SETTINGS },
    ],
  },
];

export const PAGE_ACTIONS_ID = "page-actions";
export const PIN_DRAG_THRESHOLD = 5;
export const PIN_LABEL_SEPARATOR = " > ";
