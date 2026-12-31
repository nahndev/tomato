export const ValueType = {
  DEFAULT: "default",
  DATE: "date",
  TIME: "time",
} as const;
export type ValueType = (typeof ValueType)[keyof typeof ValueType];

export const DisplayType = {
  TEXT: "text",
  DATE: "date",
  TIME: "time",
  DATETIME: "datetime",
  NUMBER: "number",
} as const;
export type DisplayType = (typeof DisplayType)[keyof typeof DisplayType];
