import { cn, Typography } from "@tomato/ui";
import type { SubmissionGraphNode } from "@/modules/submission-dependency";
import { SUBMISSION_SHORT_ID_LENGTH } from "../submission.constants";

interface SubmissionNameProps {
  node: SubmissionGraphNode;
  className?: string;
}

export function SubmissionName({ node, className }: SubmissionNameProps) {
  return (
    <Typography title={node.title || node.id} className={cn("truncate", !node.title && "font-mono text-xs", className)}>
      {node.title || node.id.slice(-SUBMISSION_SHORT_ID_LENGTH)}
    </Typography>
  );
}
