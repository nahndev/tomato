"use client";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Typography,
  type DataTableGroup,
} from "@tomato/ui";
import { EllipsisIcon, EyeIcon, FileTextIcon } from "lucide-react";
import Link from "next/link";
import type { ColumnDraft, TemplateRow } from "../../board-editor.types";

interface TemplateGroupTitleProps {
  group: DataTableGroup<TemplateRow>;
  columns: ColumnDraft[];
  onClear: (templateId: string) => void;
}

export function TemplateGroupTitle({ group, columns, onClear }: TemplateGroupTitleProps) {
  return (
    <div className="flex h-full items-center gap-2 px-4">
      <FileTextIcon className="size-3.5 shrink-0 text-muted-foreground" />
      <Typography className="truncate text-sm font-medium">{group.label}</Typography>
      <Typography className="text-xs text-muted-foreground">Template</Typography>
      <div className="pointer-events-auto ml-auto flex items-center gap-1">
        <Button asChild variant="ghost" size="icon-sm" aria-label={`Open ${group.label}`}>
          <Link href={`/templates/${group.id}`} target="_blank" rel="noreferrer">
            <EyeIcon />
          </Link>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`More for ${group.label}`}>
              <EllipsisIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem disabled={!columns.some((column) => column.items[group.id])} onSelect={() => onClear(group.id)}>
              <Typography>Clear widgets</Typography>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
