"use client";

import { DataTable, Typography, type DataTableColumn } from "@tomato/ui";
import { useTimeAgo } from "@tomato/use-relative-time";
import Link from "next/link";
import { BoardListColumn } from "../../board.constants";
import type { BoardSummary } from "../../board.types";
import { BoardListMenu } from "./board-list-menu";

interface BoardListTableProps {
  boards: BoardSummary[];
  onDelete: (id: string) => void;
}

interface BoardListCellProps {
  column: DataTableColumn;
  board: BoardSummary;
}

const COLUMNS: DataTableColumn[] = [
  { id: BoardListColumn.NAME, label: "NAME", size: { width: 3 } },
  { id: BoardListColumn.TEMPLATES, label: "TEMPLATES", size: { width: 1 } },
  { id: BoardListColumn.UPDATED, label: "UPDATED", size: { width: 1 } },
];

function BoardUpdatedAgo({ board }: { board: BoardSummary }) {
  const updatedAgo = useTimeAgo(board.updatedAt);

  return (
    <time dateTime={board.updatedAt} className="text-muted-foreground">
      {updatedAgo}
    </time>
  );
}

function BoardListCell({ column, board }: BoardListCellProps) {
  if (column.id === BoardListColumn.TEMPLATES)
    return <Typography className="text-muted-foreground tabular-nums">{board._count.templates}</Typography>;
  if (column.id === BoardListColumn.UPDATED) return <BoardUpdatedAgo board={board} />;
  return <Typography className="truncate font-medium">{board.name}</Typography>;
}

export function BoardListTable({ boards, onDelete }: BoardListTableProps) {
  return (
    <DataTable
      columns={COLUMNS}
      items={boards}
      renderHeader={(column) => <Typography>{column.label}</Typography>}
      renderCell={(column, board) => <BoardListCell column={column} board={board} />}
      renderRowLink={(board) => (
        <Link
          href={`/system/boards/${board.id}`}
          aria-label={board.name}
          className="absolute inset-0 outline-none focus-ring"
        />
      )}
      renderRowActions={(board) => <BoardListMenu board={board} onDelete={onDelete} />}
    />
  );
}
