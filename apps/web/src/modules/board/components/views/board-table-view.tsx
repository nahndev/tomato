"use client";

import { DataTable, Typography } from "@tomato/ui";
import { formatCell } from "../../utils/format-cell";
import type { Board, BoardColumn, Submission } from "../../board.types";
import { DeleteSubmissionButton } from "./delete-submission-button";
import { SubmissionRowLink } from "./submission-row-link";

interface BoardTableViewProps {
  board: Board;
  columns: BoardColumn[];
  submissions: Submission[];
  onDelete: (id: string) => void;
}

function BoardTableHeader({ column }: { column: BoardColumn }) {
  return (
    <div className="truncate">
      <Typography>{column.label}</Typography>
    </div>
  );
}

export function BoardTableView({ board, columns, submissions, onDelete }: BoardTableViewProps) {
  const templateNames = new Map(board.templates.map(({ templateId, template }) => [templateId, template.name]));

  if (submissions.length === 0) {
    return <Typography as="p" className="text-sm text-muted-foreground">No submissions yet.</Typography>;
  }
  if (columns.length === 0) {
    return <Typography as="p" className="text-sm text-muted-foreground">No columns yet. Set them up in the board's table view settings.</Typography>;
  }

  return (
    <DataTable
      columns={columns}
      items={submissions}
      renderHeader={(column) => <BoardTableHeader column={column} />}
      renderCell={(column, submission) => <div className="truncate">{formatCell(column, submission)}</div>}
      renderRowLink={(submission) => (
        <SubmissionRowLink submission={submission} templateName={templateNames.get(submission.templateVersion.templateId)} />
      )}
      renderRowActions={(submission) => <DeleteSubmissionButton submissionId={submission.id} onDelete={onDelete} />}
    />
  );
}
