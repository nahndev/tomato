import { DisplayType, ValueType } from "@/shared/constants/board.constants";
import { WidgetType } from "@/shared/constants/template.constants";

export type WidgetValueTypes = Partial<Record<ValueType, DisplayType[]>>;

const NONE: WidgetValueTypes = {};
const text: WidgetValueTypes = { [ValueType.DEFAULT]: [DisplayType.TEXT] };

export const WIDGET_VALUE_TYPES: Record<WidgetType, WidgetValueTypes> = {
  [WidgetType.TEXT]: text,
  [WidgetType.TEXT_AREA]: text,
  [WidgetType.NUMBER]: { [ValueType.DEFAULT]: [DisplayType.NUMBER, DisplayType.TEXT] },
  [WidgetType.DATE]: { [ValueType.DEFAULT]: [DisplayType.DATE, DisplayType.TEXT] },
  [WidgetType.DATETIME]: {
    [ValueType.DEFAULT]: [DisplayType.DATETIME, DisplayType.TEXT, DisplayType.DATE, DisplayType.TIME],
    [ValueType.DATE]: [DisplayType.DATE, DisplayType.TEXT],
    [ValueType.TIME]: [DisplayType.TIME, DisplayType.TEXT],
  },
  [WidgetType.TIME]: { [ValueType.DEFAULT]: [DisplayType.TIME, DisplayType.TEXT] },
  [WidgetType.SELECT]: text,
  [WidgetType.CHECKBOX]: text,
  [WidgetType.RADIO]: text,
  [WidgetType.CREATED_AT]: { [ValueType.DEFAULT]: [DisplayType.DATE, DisplayType.TEXT] },
  [WidgetType.UPDATED_AT]: { [ValueType.DEFAULT]: [DisplayType.DATE, DisplayType.TEXT] },
  [WidgetType.LABEL]: NONE,
  [WidgetType.SIGNATURE]: NONE,
  [WidgetType.BUTTON]: NONE,
  [WidgetType.SUBMIT_BUTTON]: NONE,
  [WidgetType.IMAGE_UPLOADER]: NONE,
  [WidgetType.FILE_UPLOADER]: NONE,
  [WidgetType.BOARD]: NONE,
  [WidgetType.BREAK]: NONE,
  [WidgetType.SESSION]: NONE,
  [WidgetType.USERS]: NONE,
  [WidgetType.TEMPLATE]: text,
  [WidgetType.SUBMISSION_TITLE]: text,
  [WidgetType.SUBMITTED_BY]: text,
  [WidgetType.CANVAS]: NONE,
  [WidgetType.MIXED_VIEW]: NONE,
  [WidgetType.REPEAT_VIEW]: NONE,
  [WidgetType.REFER_SUBMISSION]: NONE,
};
