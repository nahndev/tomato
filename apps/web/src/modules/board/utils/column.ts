import type { CSSProperties } from "react";
import type { ColumnSize } from "../board.types";

export function getColumnSizeStyle({ width }: ColumnSize): CSSProperties {
  return { flex: `${width} 1 0%` };
}
