"use client";

import { Typography } from "@tomato/ui";
import { useMemo } from "react";
import { useSubmissionGraph } from "@/modules/submission-dependency";
import type { SubmissionDetail } from "../submission.types";
import { Graph } from "../utils/graph";
import { SubmissionBreadcrumb } from "./submission-breadcrumb";
import { SubmissionConnection } from "./submission-connection";
import { SubmissionHierarchyDialog } from "./submission-hierarchy-dialog";

interface SubmissionHeaderProps {
  submission: SubmissionDetail;
}

export function SubmissionHeader({ submission }: SubmissionHeaderProps) {
  const { id, templateVersion, title } = submission;
  const { data, isError } = useSubmissionGraph(id);
  const graph = useMemo(() => data && new Graph(data), [data]);
  const liveTitle = data?.nodes.find((node) => node.id === id)?.title ?? title;
  const name = liveTitle || templateVersion.snapshot.name || "Untitled";

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-card pr-4 pl-14 text-foreground">
      <SubmissionHierarchyDialog graph={graph} hasError={isError} submissionId={id} />
      <SubmissionBreadcrumb graph={graph} submissionId={id}>
        <Typography as="h1" title={name} className="truncate font-medium text-foreground">{name}</Typography>
      </SubmissionBreadcrumb>
      <Typography className="text-sm text-muted-foreground">v{templateVersion.version}</Typography>
      <SubmissionConnection />
    </header>
  );
}
