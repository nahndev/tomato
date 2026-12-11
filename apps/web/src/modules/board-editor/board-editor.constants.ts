import type { SystemNavGroup } from "@/modules/system";
import { DisplayType, ValueType, WidgetType } from "@tomato/constants";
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

export const COLUMN_WIDTH_STEPS = [
  100, 200, 300, 400, 500, 600, 800, 1000, 1200,
];
export const COLUMN_FLEX_STEPS = [1, 2, 3, 4, 5];

export const DISPLAY_TYPE_LABELS: Record<DisplayType, string> = {
  [DisplayType.TEXT]: "Text",
  [DisplayType.DATE]: "Date",
  [DisplayType.TIME]: "Time",
  [DisplayType.DATETIME]: "Date & time",
  [DisplayType.NUMBER]: "Number",
};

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
