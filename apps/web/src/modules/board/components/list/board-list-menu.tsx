"use client";

import {
  Button,
  ConfirmDialog,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Typography,
} from "@tomato/ui";
import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { BoardSummary } from "../../board.types";

interface BoardListMenuProps {
  board: BoardSummary;
  onDelete: (id: string) => void;
}

export function BoardListMenu({ board, onDelete }: BoardListMenuProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`More for ${board.name}`}
            className="z-10 bg-card/80 text-muted-foreground backdrop-blur-sm"
          >
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/system/boards/${board.id}`}>
              <PencilIcon />
              <Typography>Edit</Typography>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => setIsConfirmOpen(true)}>
            <Trash2Icon />
            <Typography>Delete</Typography>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={`Delete “${board.name}”?`}
        description="The board will be deleted. Its submissions are kept. This action cannot be undone."
        destructive="Delete"
        onDestructive={() => onDelete(board.id)}
      />
    </>
  );
}
