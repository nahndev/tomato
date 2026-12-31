import type { SubmissionDependencyType } from "@/shared/constants/submission.constants";

export interface SubmissionDependency {
  id: string;
  sourceId: string;
  targetId: string;
  type: SubmissionDependencyType;
  refer: string | null;
  idempotencyKey: string | null;
  meta: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface SubmissionGraphNode {
  id: string;
  title: string;
}

export interface SubmissionGraph {
  nodes: SubmissionGraphNode[];
  edges: SubmissionDependency[];
}

export interface DependencyGraphValue {
  /** The submission whose dependencies the hooks read. */
  sourceId: string;
  graph: SubmissionGraph | undefined;
}

export type SubmissionSummary = Pick<SubmissionGraphNode, "id" | "title"> & { updatedAt: string };

export interface SubmissionGraphChange {
  id: string;
}
