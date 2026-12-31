export const QuestionType = {
  SINGLE_CHOICE: 'single_choice',
  MULTIPLE_CHOICE: 'multiple_choice',
  TRUE_FALSE: 'true_false',
  SHORT_TEXT: 'short_text',
} as const;
export type QuestionType = (typeof QuestionType)[keyof typeof QuestionType];

export const QUESTION_CONTENT_MAX_LENGTH = 2000;
export const QUESTION_OPTION_ID_MAX_LENGTH = 64;
export const QUESTION_OPTION_LABEL_MAX_LENGTH = 500;
export const QUESTION_OPTION_MIN_COUNT = 2;
export const QUESTION_OPTION_MAX_COUNT = 20;
export const QUESTION_TEXT_MAX_LENGTH = 200;
export const QUESTION_TEXT_MAX_COUNT = 20;
