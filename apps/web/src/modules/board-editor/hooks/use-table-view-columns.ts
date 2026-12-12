"use client";

import type { Board } from "@/modules/board";
import { useState } from "react";
import type { ColumnDraft } from "../board-editor.types";
import { createColumn, setColumnItem } from "../utils/column";

export function useTableViewColumns(board: Board) {
  const [initialColumns] = useState<ColumnDraft[]>(board.tableSetting);
  const [columns, setColumns] = useState<ColumnDraft[]>(initialColumns);
  const [addedId, setAddedId] = useState<string | null>(null);

  function insertColumn(slot: number) {
    const column = createColumn();
    setAddedId(column.id);
    setColumns((current) => [...current.slice(0, slot), column, ...current.slice(slot)]);
  }

  return {
    columns,
    addedId,
    isReverted: JSON.stringify(columns) === JSON.stringify(initialColumns),
    setColumns,
    revert: () => setColumns(initialColumns),
    insertColumn,
    updateColumn: (next: ColumnDraft) =>
      setColumns((current) => current.map((column) => (column.id === next.id ? next : column))),
    removeColumn: (id: string) => setColumns((current) => current.filter((column) => column.id !== id)),
    clearTemplate: (templateId: string) =>
      setColumns((current) => current.map((column) => setColumnItem(column, templateId, null))),
  };
}
