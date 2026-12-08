"use client";

import { Button, Checkbox, cn, ConfirmDialog, Typography } from "@tomato/ui";
import { LoaderCircleIcon, Trash2Icon } from "lucide-react";
import type { Todo } from "../todo.types";
import { formatStartAt } from "../utils/format-start-at";

interface TodoItemProps {
  todo: Todo;
  isCurrent: boolean;
  isDelayed: boolean;
  onToggle: (id: string, isCompleted: boolean) => void;
  onDelete: (id: string) => void;
}

export function TodoItem({ todo, isCurrent, isDelayed, onToggle, onDelete }: TodoItemProps) {
  const isCompleted = Boolean(todo.completedAt);

  return (
    <li
      className={cn(
        "group grid grid-cols-[1rem_8rem_1fr_auto] items-center gap-3 rounded-lg px-3 py-2",
        isCurrent && "bg-soft",
      )}
    >
      <span className="group/check relative grid size-4 place-content-center">
        <Checkbox
          checked={isCompleted}
          onCheckedChange={(checked) => onToggle(todo.id, checked === true)}
          aria-label={`Complete ${todo.title}`}
          className={cn(isCurrent && "opacity-0 group-hover/check:opacity-100 focus-visible:opacity-100")}
        />
        {isCurrent && (
          <LoaderCircleIcon className="pointer-events-none absolute inset-0 size-4 text-primary group-hover/check:opacity-0 group-has-focus-visible/check:opacity-0 motion-safe:animate-spin" />
        )}
      </span>
      <Typography
        className={cn(
          "text-sm tabular-nums",
          isCurrent
            ? "font-medium text-soft-foreground"
            : isDelayed
              ? "font-medium text-danger"
              : "text-muted-foreground",
          isCompleted && "line-through",
        )}
      >
        {todo.startAt ? formatStartAt(new Date(todo.startAt)) : "—"}
      </Typography>
      <Typography
        className={cn(
          "truncate text-sm",
          (isCurrent || isDelayed) && "font-medium",
          isDelayed && "text-danger",
          isCompleted && "text-muted-foreground line-through",
        )}
      >
        {todo.title}
      </Typography>
      <ConfirmDialog
        title={`Delete “${todo.title}”?`}
        description="This action cannot be undone."
        destructive="Delete"
        onDestructive={() => onDelete(todo.id)}
      >
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Delete ${todo.title}`}
          className="text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
        >
          <Trash2Icon />
        </Button>
      </ConfirmDialog>
    </li>
  );
}
