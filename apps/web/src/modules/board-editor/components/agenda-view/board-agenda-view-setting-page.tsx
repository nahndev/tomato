"use client";

import { useSettledBoard } from "@/modules/board";
import { AgendaViewSetting } from "./agenda-view-setting";

export function BoardAgendaViewSettingPage({ boardId }: { boardId: string }) {
  const { board, saveAgenda } = useSettledBoard(boardId);

  if (!board) return null;

  return <AgendaViewSetting board={board} onSave={saveAgenda} />;
}
