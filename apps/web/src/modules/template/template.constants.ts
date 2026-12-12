export const RECENT_TEMPLATE_COUNT = 4;

export const TemplateColumn = {
  NAME: "name",
  CATEGORY: "category",
  UPDATED: "updated",
} as const;
export type TemplateColumn = (typeof TemplateColumn)[keyof typeof TemplateColumn];
