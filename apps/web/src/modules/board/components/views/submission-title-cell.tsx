"use client";

import Link from "next/link";
import { getSubmissionPath } from "@/modules/submission-dependency";
import type { Submission } from "../../board.types";

interface SubmissionTitleCellProps {
  submission: Submission;
  templateName: string | undefined;
}

export function SubmissionTitleCell({ submission, templateName }: SubmissionTitleCellProps) {
  return (
    <div className="truncate">
      <Link href={getSubmissionPath(submission.id)} className="font-medium after:absolute after:inset-0 hover:underline">
        {submission.title || templateName || "Untitled"}
      </Link>
    </div>
  );
}
