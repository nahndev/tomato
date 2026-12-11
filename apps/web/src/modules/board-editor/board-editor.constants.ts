import type { SystemNavGroup } from "@/modules/system";
import { ValueType, WidgetType } from "@tomato/constants";
import { BookIcon, CalendarDaysIcon, TableIcon } from "lucide-react";

export const BOARD_SETTING_SECTIONS: readonly SystemNavGroup[] = [
  {
    label: "Settings",
    children: [{ label: "Templates", href: "/templates", icon: BookIcon }],
  },
  {
    label: "Views",
    children: [
      { label: "Table view", href: "/table", icon: TableIcon },
      { label: "Agenda view", href: "/agenda", icon: CalendarDaysIcon },
    ],
  },
];

export const COLUMN_MIN_WIDTH = 160;
export const COLUMN_RESIZE_KEY_STEP = 20;
export const AUTO_SAVE_DELAY_MS = 600;

export const VALUE_TYPE_LABELS: Record<ValueType, string> = {
  [ValueType.DEFAULT]: "Default",
  [ValueType.DATE]: "Date",
  [ValueType.TIME]: "Time",
};

export const DATE_WIDGET_TYPES: readonly WidgetType[] = [WidgetType.DATE, WidgetType.DATETIME, WidgetType.CREATED_AT];

export const AGENDA_FIELDS = [
  { key: "titleWidget", label: "Title", widgetTypes: [WidgetType.TEXT, WidgetType.TEXT_AREA] },
  { key: "startWidget", label: "Start", widgetTypes: DATE_WIDGET_TYPES },
  { key: "endWidget", label: "End", widgetTypes: DATE_WIDGET_TYPES },
] as const;

/** Radix Select forbids an empty item value, so a sentinel stands for "no widget". */
export const UNSELECTED = "__unselected__";
