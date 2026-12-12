"use client";

import { DataTable, Typography, type DataTableColumn } from "@tomato/ui";
import { DEFAULT_COLUMN_SIZE } from "../../board.constants";
import { formatCell } from "../../utils/format-cell";
import type { Board, BoardColumn, Submission } from "../../board.types";
import { DeleteSubmissionButton } from "./delete-submission-button";
import { SubmissionTitleCell } from "./submission-title-cell";

interface BoardTableViewProps {
  board: Board;
  columns: BoardColumn[];
  submissions: Submission[];
  onDelete: (id: string) => void;
}

interface BoardTableCellProps {
  column: DataTableColumn | BoardColumn;
  submission: Submission;
  templateName: string | undefined;
}

function BoardTableHeader({ column }: { column: DataTableColumn }) {
  return (
    <div className="truncate">
      <Typography>{column.label}</Typography>
    </div>
  );
}

function BoardTableCell({ column, submission, templateName }: BoardTableCellProps) {
  if (!("items" in column)) return <SubmissionTitleCell submission={submission} templateName={templateName} />;
  return <div className="truncate">{formatCell(column, submission)}</div>;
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
      renderHeader={(column) => <BoardTableHeader column={column} />}
      renderCell={(column, submission) => (
        <BoardTableCell
          column={column}
          submission={submission}
          templateName={templateNames.get(submission.templateVersion.templateId)}
        />
      )}
      renderRowActions={(submission) => <DeleteSubmissionButton submissionId={submission.id} onDelete={onDelete} />}
    />
  );
}
