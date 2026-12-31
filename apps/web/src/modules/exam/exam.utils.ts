import { generateId } from "@tomato/protocol";
import { QUESTION_OPTION_MIN_COUNT, QuestionType } from "./exam.constants";
import type { Question } from "./exam.types";

export interface QuestionOption {
  id: string;
  label: string;
}

/** The form keeps the answers of every type, so changing the type and back loses nothing. */
export interface QuestionDraft {
  type: QuestionType;
  content: string;
  options: QuestionOption[];
  correctIds: string[];
  isTrue: boolean | null;
  /** One accepted text per line. */
  texts: string;
}

export const createOption = (): QuestionOption => ({ id: generateId(), label: "" });

export function hasOptions(type: QuestionType): boolean {
  return type === QuestionType.SINGLE_CHOICE || type === QuestionType.MULTIPLE_CHOICE;
}

export function toQuestionDraft(question: Question | null): QuestionDraft {
  const draft: QuestionDraft = {
    type: question?.type ?? QuestionType.SINGLE_CHOICE,
    content: question?.content ?? "",
    options: question?.options.length ? question.options : Array.from({ length: QUESTION_OPTION_MIN_COUNT }, createOption),
    correctIds: [],
    isTrue: null,
    texts: "",
  };
  if (question?.type === QuestionType.SINGLE_CHOICE) return { ...draft, correctIds: [question.answer] };
  if (question?.type === QuestionType.MULTIPLE_CHOICE) return { ...draft, correctIds: question.answer };
  if (question?.type === QuestionType.TRUE_FALSE) return { ...draft, isTrue: question.answer };
  if (question?.type === QuestionType.SHORT_TEXT) return { ...draft, texts: question.answer.join("\n") };
  return draft;
}

/** What `questionSchema` checks. */
export function fromQuestionDraft({ type, content, options, correctIds, isTrue, texts }: QuestionDraft) {
  const answers: Record<QuestionType, unknown> = {
    [QuestionType.SINGLE_CHOICE]: correctIds[0],
    [QuestionType.MULTIPLE_CHOICE]: correctIds,
    [QuestionType.TRUE_FALSE]: isTrue,
    [QuestionType.SHORT_TEXT]: texts
      .split("\n")
      .map((text) => text.trim())
      .filter(Boolean),
  };
  return { type, content, options: hasOptions(type) ? options : [], answer: answers[type] };
}

export function getAnswerText(question: Question): string {
  const getLabel = (id: string) => question.options.find((option) => option.id === id)?.label ?? "";
  if (question.type === QuestionType.SINGLE_CHOICE) return getLabel(question.answer);
  if (question.type === QuestionType.MULTIPLE_CHOICE) return question.answer.map(getLabel).join(", ");
  if (question.type === QuestionType.TRUE_FALSE) return question.answer ? "True" : "False";
  return question.answer.join(", ");
}
