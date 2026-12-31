export const SUBMISSION_SHORT_ID_LENGTH = 8;
export const MAX_BREADCRUMB_ANCESTORS = 3;
export const CHILDREN_MENU_CLOSE_DELAY_MS = 200;

export const GRAPH_NODE_WIDTH = 224;
export const GRAPH_NODE_HEIGHT = 56;
export const GRAPH_COLUMN_GAP = 64;
export const GRAPH_ROW_GAP = 16;

export const SubmissionTreeNodeKind = {
  NODE: "node",
  REFER: "refer",
} as const;
export type SubmissionTreeNodeKind = (typeof SubmissionTreeNodeKind)[keyof typeof SubmissionTreeNodeKind];
