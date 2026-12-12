export interface ColumnSize {
  width: number;
}

export interface DataTableColumn {
  id: string;
  label: string;
  size: ColumnSize;
}

export interface DataTableRow {
  id: string;
}

export interface DataTableGroup<TRow extends DataTableRow> {
  id: string;
  label: string;
  rows: TRow[];
}
