"use client";

import {
  Button,
  Checkbox,
  cn,
  ConfirmDialog,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Spinner,
  Typography,
} from "@tomato/ui";
import { useLate, useRelativeDayTime } from "@tomato/use-relative-time";
import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import type { Todo, TodoHandlers } from "../todo.types";
import { formatTime } from "../utils/format-time";
import { isOverdue } from "../utils/is-overdue";
import { isPending } from "../utils/is-pending";
import { TodoItemEditor } from "./todo-item-editor";

interface TodoItemProps extends TodoHandlers {
  todo: Todo;
  now: Date;
}

export function TodoItem({ todo, now, onToggle, onDelete, onEdit }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const isCompleted = Boolean(todo.completedAt);
  const isLate = isOverdue(todo, now);
  const canEdit = Boolean(onEdit) && !isCompleted;
  const hasActions = canEdit || Boolean(onDelete);
  const late = useLate(isLate ? todo.deadlineAt : null);
  const deadline = useRelativeDayTime(todo.deadlineAt);

  return (
    <li
      className={cn(
        "group flex items-center gap-3 rounded-md px-4 py-2.5 motion-base",
        isLate ? "bg-muted" : "hover:bg-hover",
      )}
    >
      <Checkbox
        checked={isCompleted}
        disabled={!onToggle}
        onCheckedChange={(checked) => onToggle?.(todo.id, checked === true)}
        aria-label={`Complete ${todo.title}`}
        className={cn("rounded-full", isLate && "border-danger")}
      />
      {isEditing && onEdit ? (
        <div className="flex min-w-0 flex-1">
          <TodoItemEditor
            todo={todo}
            onSave={(draft) => onEdit(todo.id, draft)}
            onClose={() => setIsEditing(false)}
          />
        </div>
      ) : (
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Typography
            title={todo.title}
            className={cn("truncate text-sm", isCompleted && "text-muted-foreground line-through")}
          >
            {todo.title}
          </Typography>
          <Typography className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
            {late && (
              <>
                <Typography className="font-medium text-danger">{late}</Typography>
                <Typography aria-hidden>·</Typography>
              </>
            )}
            {isPending(todo, now) && <Spinner aria-label="Pending" className="size-3" />}
            {todo.completedAt ? (
              <Typography>Done at {formatTime(new Date(todo.completedAt))}</Typography>
            ) : (
              <Typography>{deadline ?? "No deadline"}</Typography>
            )}
          </Typography>
        </div>
      )}
      {hasActions && !isEditing && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={`Actions of ${todo.title}`}
              className={cn(
                "shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 pointer-coarse:opacity-100",
                isLate && "opacity-100",
              )}
            >
              <EllipsisIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {canEdit && (
              <DropdownMenuItem onSelect={() => setIsEditing(true)}>
                <PencilIcon />
                <Typography>Edit</Typography>
              </DropdownMenuItem>
            )}
            {onDelete && (
              <DropdownMenuItem variant="destructive" onSelect={() => setIsConfirmingDelete(true)}>
                <Trash2Icon />
                <Typography>Delete</Typography>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {onDelete && (
        <ConfirmDialog
          open={isConfirmingDelete}
          onOpenChange={setIsConfirmingDelete}
          title={`Delete “${todo.title}”?`}
          description="This action cannot be undone."
          destructive="Delete"
          onDestructive={() => onDelete(todo.id)}
        />
      )}
    </li>
  );
}
