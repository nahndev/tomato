"use client";

import { PageLayout } from "@/modules/system";
import { Spinner } from "@tomato/ui";
import { notFound } from "next/navigation";
import { BoardView } from "../../board.constants";
import { useBoard } from "../../hooks/use-board";
import { BoardSubmissions } from "./board-submissions";

interface BoardSubmissionPageProps {
  boardId: string;
  view?: string;
}

export function BoardSubmissionPage({ boardId, view }: BoardSubmissionPageProps) {
  const { board, isLoading, hasError } = useBoard(boardId);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted-foreground">
        <Spinner />
      </div>
    );
  }

  if (hasError || !board) notFound();

  const isViewEnabled = {
    [BoardView.TABLE]: board.tableSetting.length > 0,
    [BoardView.AGENDA]: Object.keys(board.agendaSetting).length > 0,
  };
  const views = Object.values(BoardView).filter((entry) => isViewEnabled[entry]);

  return (
    <PageLayout title={board.name} description="Submissions of this board">
      <BoardSubmissions board={board} views={views} view={views.find((entry) => entry === view) ?? views[0]} />
    </PageLayout>
  );
}
