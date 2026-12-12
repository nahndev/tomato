"use client";

import { Button, ConfirmDialog } from "@tomato/ui";
import { Trash2Icon } from "lucide-react";

interface DeleteSubmissionButtonProps {
  submissionId: string;
  onDelete: (id: string) => void;
}

export function DeleteSubmissionButton({ submissionId, onDelete }: DeleteSubmissionButtonProps) {
  return (
    <ConfirmDialog
      title="Delete this submission?"
      description="This action cannot be undone."
      destructive="Delete"
      onDestructive={() => onDelete(submissionId)}
    >
      <Button variant="ghost" size="icon-xs" aria-label="Delete submission" className="text-muted-foreground">
        <Trash2Icon />
      </Button>
    </ConfirmDialog>
  );
}
