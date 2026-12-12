"use client";

import type { Board, BoardColumn } from "@/modules/board";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { AUTO_SAVE_DELAY_MS } from "../board-editor.constants";
import type { ColumnDraft } from "../board-editor.types";
import { prepareColumns } from "../utils/column";

export function useTableViewAutoSave(
  board: Board,
  columns: ColumnDraft[],
  onSave: (setting: BoardColumn[]) => Promise<Board>,
) {
  const [savedKey, setSavedKey] = useState(() => JSON.stringify(board.tableSetting));
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const templateIds = useMemo(() => board.templates.map((template) => template.templateId), [board.templates]);
  const preparedKey = useMemo(() => {
    const prepared = prepareColumns(columns, templateIds);
    return prepared && JSON.stringify(prepared);
  }, [columns, templateIds]);

  const save = useEffectEvent(async (key: string) => {
    try {
      await onSave(JSON.parse(key) as BoardColumn[]);
      setSavedKey(key);
      setFailedKey(null);
    } catch {
      setFailedKey(key);
    }
  });

  useEffect(() => {
    if (!preparedKey || preparedKey === savedKey || preparedKey === failedKey) return;
    const timer = window.setTimeout(() => void save(preparedKey), AUTO_SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [preparedKey, savedKey, failedKey]);

  return {
    isInvalid: preparedKey === null,
    isFailed: preparedKey !== null && preparedKey === failedKey,
    isPending: preparedKey !== null && preparedKey !== savedKey,
  };
}
