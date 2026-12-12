"use client";

import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, Typography } from "@tomato/ui";
import { useDataTableEditor } from "@tomato/ui/client";
import { PlusIcon, RotateCcwIcon, Trash2Icon } from "lucide-react";

interface TableViewToolbarProps {
  isReverted: boolean;
  onRevert: () => void;
  onAdd: () => void;
}

export function TableViewToolbar({ isReverted, onRevert, onAdd }: TableViewToolbarProps) {
  const hasSelection = useDataTableEditor((state) => state.selectedId !== null);
  const markPointerInside = useDataTableEditor((state) => state.markPointerInside);
  const removeSelected = useDataTableEditor((state) => state.removeSelected);

  return (
    <div role="toolbar" aria-label="Table columns" className="flex items-center gap-2" onPointerDownCapture={markPointerInside}>
      <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5 shadow-xs">
        <Button variant="ghost" size="sm" onClick={onRevert} disabled={isReverted}>
          <RotateCcwIcon />
          <Typography>Revert</Typography>
        </Button>
        <div className="mx-0.5 h-5 w-px bg-border" />
        <Button variant="ghost" size="sm" onClick={onAdd}>
          <PlusIcon />
          <Typography>Add column</Typography>
        </Button>
      </div>
      {hasSelection && (
        <div className="flex items-center rounded-lg border border-border bg-card p-0.5 shadow-xs">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove column"
                  className="text-danger hover:text-danger"
                  onClick={removeSelected}
                >
                  <Trash2Icon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Remove column</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}
    </div>
  );
}
