"use client";

import { DataState, toast, Typography } from "@tomato/ui";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { getSubmissionPath } from "@/modules/submission-dependency";
import { PageActionPortal } from "@/modules/system";
import { BoardView } from "../../board.constants";
import { useBoardSubmissions } from "../../hooks/use-board-submissions";
import { BoardAgendaView } from "../views/board-agenda-view";
import { BoardTableView } from "../views/board-table-view";
import { BoardViewToggle } from "../views/board-view-toggle";
import { NewSubmissionButton } from "./new-submission-button";
import type { CreateSubmissionInput } from "../../board.schemas";
import type { Board } from "../../board.types";
import { getWeekRange, getWeekStart } from "../../utils/agenda";

interface BoardSubmissionsProps {
  board: Board;
  views: BoardView[];
  view?: BoardView;
}

export function BoardSubmissions({ board, views, view }: BoardSubmissionsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));
  const range = view === BoardView.AGENDA ? getWeekRange(weekStart) : undefined;
  const { submissions, isLoading, hasError, add, remove } = useBoardSubmissions(board, view, range);
  const isTemplateMissing = board.templates.length === 0;
  const isViewToggleShown = view !== undefined && views.length > 1;

  async function handleCreate(input: CreateSubmissionInput) {
    const submission = await add(input);
    router.push(getSubmissionPath(submission.id));
  }

  function handleViewChange(next: BoardView) {
    router.replace(next === views[0] ? pathname : `${pathname}?view=${next}`, { scroll: false });
  }

  async function handleDelete(id: string) {
    try {
      await remove(id);
    } catch {
      toast.error("Could not delete the submission");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageActionPortal>
        <NewSubmissionButton templates={board.templates} onCreate={handleCreate} />
      </PageActionPortal>
      {(isTemplateMissing || isViewToggleShown) && (
        <div className="flex items-center justify-between gap-4">
          {isTemplateMissing && (
            <Typography as="p" className="text-sm text-muted-foreground">
              Link a template in the board settings to create submissions.
            </Typography>
          )}
          {isViewToggleShown && (
            <div className="ml-auto flex items-center gap-2">
              <BoardViewToggle value={view} views={views} onChange={handleViewChange} />
            </div>
          )}
        </div>
      )}
      <DataState
        isLoading={isLoading}
        hasError={hasError}
        errorMessage="Could not load the submissions."
        loadingClassName="py-10"
      >
        {!view && <Typography as="p" className="text-sm text-muted-foreground">This board has no views yet.</Typography>}
        {view === BoardView.TABLE && (
          <BoardTableView board={board} columns={board.tableSetting} submissions={submissions} onDelete={handleDelete} />
        )}
        {view === BoardView.AGENDA && (
          <BoardAgendaView board={board} submissions={submissions} weekStart={weekStart} onWeekChange={setWeekStart} />
        )}
      </DataState>
    </div>
  );
}
