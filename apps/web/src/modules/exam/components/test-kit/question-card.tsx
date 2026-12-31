"use client";

import { useSortable } from "@dnd-kit/react/sortable";
import { Badge, Button, cn, ConfirmDialog, Typography } from "@tomato/ui";
import { GripVerticalIcon, Trash2Icon } from "lucide-react";
import { QUESTION_TYPE_LABELS } from "../../exam.constants";
import type { Question } from "../../exam.types";
import { getAnswerText } from "../../exam.utils";

interface QuestionCardProps {
  question: Question;
  index: number;
  onOpen: () => void;
  onDelete: () => void;
}

export function QuestionCard({ question, index, onOpen, onDelete }: QuestionCardProps) {
  const { ref, handleRef, isDragging } = useSortable({ id: question.id, index });
  const number = index + 1;

  return (
    <li
      ref={ref}
      className={cn(
        "relative flex items-start gap-3 rounded-lg border border-border bg-card p-3 motion-base hover:bg-muted",
        isDragging && "z-10 shadow-popover",
      )}
    >
      <button
        type="button"
        aria-label={`Edit question ${number}`}
        onClick={onOpen}
        className="absolute inset-0 rounded-lg outline-none focus-ring"
      />
      <button
        ref={handleRef}
        type="button"
        aria-label={`Drag question ${number} to reorder`}
        className="relative flex size-6 shrink-0 cursor-grab items-center justify-center text-muted-foreground active:cursor-grabbing"
      >
        <GripVerticalIcon className="size-4" />
      </button>
      <Typography className="w-6 shrink-0 text-right text-muted-foreground">{number}</Typography>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Typography as="p" className="line-clamp-3 font-medium wrap-anywhere whitespace-pre-line">
          {question.content}
        </Typography>
        <Typography as="p" className="truncate text-sm text-muted-foreground">
          Answer: {getAnswerText(question)}
        </Typography>
      </div>
      <Badge className="neutral">
        <Typography>{QUESTION_TYPE_LABELS[question.type]}</Typography>
      </Badge>
      <ConfirmDialog
        title={`Delete question ${number}?`}
        description="This action cannot be undone."
        destructive="Delete"
        onDestructive={onDelete}
      >
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Delete question ${number}`}
          className="relative text-muted-foreground"
        >
          <Trash2Icon />
        </Button>
      </ConfirmDialog>
    </li>
  );
}
