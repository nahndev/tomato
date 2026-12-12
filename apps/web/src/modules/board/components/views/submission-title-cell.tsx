"use client";

import { Button, ConfirmDialog } from "@tomato/ui";
import { Trash2Icon } from "lucide-react";
import Link from "next/link";
import { getSubmissionPath } from "@/modules/submission-dependency";
import type { Submission } from "../../board.types";

interface SubmissionTitleCellProps {
  submission: Submission;
  templateName: string | undefined;
  onDelete: (id: string) => void;
}

export function SubmissionTitleCell({ submission, templateName, onDelete }: SubmissionTitleCellProps) {
  return (
    <div className="flex items-center gap-2">
      <Link
        href={getSubmissionPath(submission.id)}
        className="min-w-0 truncate font-medium after:absolute after:inset-0 hover:underline"
      >
        {submission.title || templateName || "Untitled"}
      </Link>
      <div className="relative z-10 ml-auto shrink-0">
        <ConfirmDialog
          title="Delete this submission?"
          description="This action cannot be undone."
          destructive="Delete"
          onDestructive={() => onDelete(submission.id)}
        >
          <Button variant="ghost" size="icon-xs" aria-label="Delete submission" className="text-muted-foreground">
            <Trash2Icon />
          </Button>
        </ConfirmDialog>
      </div>
    </div>
  );
}
