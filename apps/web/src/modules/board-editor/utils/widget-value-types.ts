import type { DisplayType, ValueType } from "@/shared/constants/board.constants";
import type { WidgetType } from "@/shared/constants/template.constants";
import { WIDGET_VALUE_TYPES } from "../constants/widget-value-types.constants";

export function getValueTypes(type: WidgetType): ValueType[] {
  return Object.keys(WIDGET_VALUE_TYPES[type]) as ValueType[];
}

export function getValueTypeDisplayTypes(type: WidgetType, valueType: ValueType): DisplayType[] {
  return WIDGET_VALUE_TYPES[type][valueType] ?? [];
}

/** `null` (no constraint yet) when there are no entries. */
export function getCommonDisplayTypes(
  entries: { widgetType: WidgetType; property: ValueType }[],
): DisplayType[] | null {
  if (entries.length === 0) return null;
  return entries
    .map(({ widgetType, property }) => getValueTypeDisplayTypes(widgetType, property))
    .reduce((common, types) => common.filter((type) => types.includes(type)));
}
