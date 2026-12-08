import type { CSSProperties } from "react";

/** `undefined` for a tag the department has not created: it keeps its neutral classes. */
export function getTagStyle(color: string | undefined): CSSProperties | undefined {
  if (!color) return undefined;
  return {
    color: `color-mix(in oklab, ${color} 75%, var(--foreground))`,
    backgroundColor: `color-mix(in oklab, ${color} 18%, transparent)`,
  };
}
