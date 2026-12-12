"use client";

import { useBoard } from "@/modules/board";
import { PageLayout, PageNavigation } from "@/modules/system";
import { Spinner } from "@tomato/ui";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BOARD_SETTING_SECTIONS } from "../board-editor.constants";

interface BoardSettingsLayoutProps {
  boardId: string;
  children: ReactNode;
}

export function BoardSettingsLayout({ boardId, children }: BoardSettingsLayoutProps) {
  const { board, isLoading, hasError } = useBoard(boardId);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted-foreground">
        <Spinner />
      </div>
    );
  }

  if (hasError || !board) notFound();

  return (
    <PageLayout title={board.name} description="Board settings">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <PageNavigation
          items={BOARD_SETTING_SECTIONS.flatMap((section) => section.children)}
          basePath={`/system/boards/${boardId}/settings`}
        />
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </PageLayout>
  );
}
