import { NavIcon, type SystemNavGroup } from "@/modules/system";

export const EXAM_NAV_ITEMS: readonly SystemNavGroup[] = [
  {
    label: "Tests",
    children: [{ label: "My tests", href: "/exam", icon: NavIcon.CLIPBOARD_PEN }],
  },
  {
    label: "Management",
    children: [
      { label: "Test kits", href: "/exam/test-kits", icon: NavIcon.LIBRARY },
      { label: "Exams", href: "/exam/exams", icon: NavIcon.GRADUATION_CAP },
    ],
  },
];

export const TEST_KIT_PAGE_SIZE = 20;
export const TEST_KIT_NAME_MAX_LENGTH = 100;

export const TestKitColumn = {
  NAME: "name",
  QUESTIONS: "questions",
  TYPES: "types",
} as const;
export type TestKitColumn = (typeof TestKitColumn)[keyof typeof TestKitColumn];

export const QuestionType = {
  SINGLE_CHOICE: "single_choice",
  MULTIPLE_CHOICE: "multiple_choice",
  TRUE_FALSE: "true_false",
  SHORT_TEXT: "short_text",
} as const;
export type QuestionType = (typeof QuestionType)[keyof typeof QuestionType];

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  [QuestionType.SINGLE_CHOICE]: "Single choice",
  [QuestionType.MULTIPLE_CHOICE]: "Multiple choice",
  [QuestionType.TRUE_FALSE]: "True / false",
  [QuestionType.SHORT_TEXT]: "Short text",
};

export const QUESTION_CONTENT_MAX_LENGTH = 2000;
export const QUESTION_OPTION_LABEL_MAX_LENGTH = 500;
export const QUESTION_OPTION_MIN_COUNT = 2;
export const QUESTION_OPTION_MAX_COUNT = 20;
export const QUESTION_TEXT_MAX_LENGTH = 200;
export const QUESTION_TEXT_MAX_COUNT = 20;
