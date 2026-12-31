export const INTERNAL_KEY_HEADER = 'x-internal-key';

export const SubmissionDocKey = {
  VALUES: 'values',
  META: 'meta',
} as const;
export type SubmissionDocKey = (typeof SubmissionDocKey)[keyof typeof SubmissionDocKey];
