"use client";

import { useSettledBoard } from "@/modules/board";
import { TemplateSetting } from "./template-setting";

export function BoardTemplateSettingPage({ boardId }: { boardId: string }) {
  const { board, update } = useSettledBoard(boardId);

  if (!board) return null;

  return <TemplateSetting board={board} onSave={update} />;
}
