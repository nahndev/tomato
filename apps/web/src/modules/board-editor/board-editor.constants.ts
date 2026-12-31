import { NavIcon, type SystemNavGroup } from "@/modules/system";
import { ValueType } from "@/shared/constants/board.constants";
import { WidgetType } from "@/shared/constants/template.constants";

export const BOARD_SETTING_SECTIONS: readonly SystemNavGroup[] = [
  {
    label: "Settings",
    children: [{ label: "Templates", href: "/templates", icon: NavIcon.BOOK }],
  },
  {
    label: "Views",
    children: [
      { label: "Table view", href: "/table", icon: NavIcon.TABLE },
      { label: "Agenda view", href: "/agenda", icon: NavIcon.CALENDAR_DAYS },
    ],
  },
];

export const AUTO_SAVE_DELAY_MS = 600;

export const VALUE_TYPE_LABELS: Record<ValueType, string> = {
  [ValueType.DEFAULT]: "Default",
  [ValueType.DATE]: "Date",
  [ValueType.TIME]: "Time",
};

export const DATE_WIDGET_TYPES: readonly WidgetType[] = [WidgetType.DATE, WidgetType.DATETIME, WidgetType.CREATED_AT, WidgetType.UPDATED_AT];

export const AGENDA_FIELDS = [
  { key: "titleWidget", label: "Title", widgetTypes: [WidgetType.TEXT, WidgetType.TEXT_AREA] },
  { key: "startWidget", label: "Start", widgetTypes: DATE_WIDGET_TYPES },
  { key: "endWidget", label: "End", widgetTypes: DATE_WIDGET_TYPES },
] as const;

/** Radix Select forbids an empty item value, so a sentinel stands for "no widget". */
export const UNSELECTED = "__unselected__";
