export const ClientColumn = {
  NAME: "name",
  ID: "id",
  TYPE: "type",
  REDIRECT: "redirect",
} as const;
export type ClientColumn = (typeof ClientColumn)[keyof typeof ClientColumn];
