"use client";

import { DataTable, Typography } from "@tomato/ui";
import { DEFAULT_COLUMN_SIZE } from "../../board.constants";
import { formatCell } from "../../utils/format-cell";
import type { Board, BoardColumn, Submission } from "../../board.types";
import { SubmissionTitleCell } from "./submission-title-cell";

interface BoardTableViewProps {
  board: Board;
  columns: BoardColumn[];
  submissions: Submission[];
  onDelete: (id: string) => void;
}

export function BoardTableView({ board, columns, submissions, onDelete }: BoardTableViewProps) {
  const templateNames = new Map(board.templates.map(({ templateId, template }) => [templateId, template.name]));

  if (submissions.length === 0) {
    return <Typography as="p" className="text-sm text-muted-foreground">No submissions yet.</Typography>;
  }

  return (
    <DataTable
      columns={[{ id: "title", label: "Title", size: DEFAULT_COLUMN_SIZE }, ...columns]}
      items={submissions}
      renderHeader={(column) => (
        <div className="truncate">
          <Typography>{column.label}</Typography>
        </div>
      )}
      renderCell={(column, submission) =>
        "items" in column ? (
          <div className="truncate">{formatCell(column, submission)}</div>
        ) : (
          <SubmissionTitleCell
            submission={submission}
            templateName={templateNames.get(submission.templateVersion.templateId)}
            onDelete={onDelete}
          />
        )
      }
    />
  );
}
