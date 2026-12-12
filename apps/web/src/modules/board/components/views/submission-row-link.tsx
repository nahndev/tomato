"use client";

import Link from "next/link";
import { getSubmissionPath } from "@/modules/submission-dependency";
import type { Submission } from "../../board.types";

interface SubmissionRowLinkProps {
  submission: Submission;
  templateName: string | undefined;
}

export function SubmissionRowLink({ submission, templateName }: SubmissionRowLinkProps) {
  return (
    <Link
      href={getSubmissionPath(submission.id)}
      aria-label={submission.title || templateName || "Untitled"}
      className="absolute inset-0 outline-none focus-ring"
    />
  );
}
