"use client";

import {
  Button,
  DataState,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Typography,
} from "@tomato/ui";
import { NetworkIcon } from "lucide-react";
import { useState } from "react";
import type { Graph } from "../utils/graph";
import { SubmissionGraphView } from "./submission-graph-view";

interface SubmissionHierarchyDialogProps {
  graph: Graph | undefined;
  hasError: boolean;
  submissionId: string;
}

export function SubmissionHierarchyDialog({ graph, hasError, submissionId }: SubmissionHierarchyDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Show the hierarchy">
          <NetworkIcon />
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-[80vh] flex-col sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle><Typography>Hierarchy</Typography></DialogTitle>
          <DialogDescription>
            <Typography>From parent to child, left to right. A dashed line is a link to a submission shown under another parent.</Typography>
          </DialogDescription>
        </DialogHeader>
        <DataState isLoading={!graph && !hasError} hasError={!graph} errorMessage="Could not load the hierarchy.">
          {graph && <SubmissionGraphView graph={graph} submissionId={submissionId} onNavigate={() => setIsOpen(false)} />}
        </DataState>
      </DialogContent>
    </Dialog>
  );
}
