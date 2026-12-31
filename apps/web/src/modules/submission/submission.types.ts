import type { Submission } from "@/modules/board";
import type { SubmissionDependency } from "@/modules/submission-dependency";
import type { TemplateVersion } from "@/shared/types/template.types";
import type { SubmissionTreeNodeKind } from "./submission.constants";

export interface SubmissionTreeNode {
  id: string;
  title: string;
  kind: SubmissionTreeNodeKind;
  depth: number;
  edge: SubmissionDependency | null;
  children: SubmissionTreeNode[];
}

export interface SubmissionGraphLayoutNode {
  id: string;
  title: string;
  childCount: number;
  x: number;
  y: number;
}

export interface SubmissionGraphLayoutLink {
  id: string;
  sourceId: string;
  targetId: string;
  path: string;
  /** Leads to a submission placed under another parent. */
  isRefer: boolean;
}

export interface SubmissionGraphLayout {
  nodes: SubmissionGraphLayoutNode[];
  links: SubmissionGraphLayoutLink[];
  width: number;
  height: number;
}

export type SubmissionDetail = Omit<Submission, "templateVersion"> & { templateVersion: TemplateVersion };
