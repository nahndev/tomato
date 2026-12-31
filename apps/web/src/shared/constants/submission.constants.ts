export const SubmissionDependencyType = {
  PARENT: "parent",
  REFERENCE: "reference",
} as const;
export type SubmissionDependencyType = (typeof SubmissionDependencyType)[keyof typeof SubmissionDependencyType];
