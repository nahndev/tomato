export const Theme = {
  TWILIGHT: "twilight",
  RASPBERRY: "raspberry",
  OCHRE: "ochre",
  GREEN: "green",
  SEAGREEN: "seagreen",
  SHADOW: "shadow",
  CRAYOLA: "crayola",
  NAVY: "navy",
  TOMATO: "tomato",
  STEEL: "steel",
} as const;
export type Theme = (typeof Theme)[keyof typeof Theme];

export const DEFAULT_THEME: Theme = Theme.TOMATO;

export const THEME_COOKIE = "theme";
export const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const THEME_LABELS: Record<Theme, string> = {
  [Theme.TWILIGHT]: "Twilight",
  [Theme.RASPBERRY]: "Raspberry",
  [Theme.OCHRE]: "Ochre",
  [Theme.GREEN]: "Green",
  [Theme.SEAGREEN]: "Sea Green",
  [Theme.SHADOW]: "Shadow",
  [Theme.CRAYOLA]: "Crayola",
  [Theme.NAVY]: "Navy",
  [Theme.TOMATO]: "Tomato",
  [Theme.STEEL]: "Steel",
};
