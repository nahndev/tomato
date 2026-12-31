import {
  QUESTION_OPTION_MAX_COUNT,
  QUESTION_OPTION_MIN_COUNT,
  QUESTION_TEXT_MAX_COUNT,
  QUESTION_TEXT_MAX_LENGTH,
  QuestionType,
} from './questions.constants';
import type { QuestionAnswer, QuestionData, QuestionOption } from './questions.types';

export function hasOptions(type: unknown): boolean {
  return type === QuestionType.SINGLE_CHOICE || type === QuestionType.MULTIPLE_CHOICE;
}

export function hasValidOptionCount(type: unknown, options: unknown): boolean {
  if (!hasOptions(type)) return true;
  return (
    Array.isArray(options) &&
    options.length >= QUESTION_OPTION_MIN_COUNT &&
    options.length <= QUESTION_OPTION_MAX_COUNT
  );
}

/** The values come from a request: none of them can be trusted to have its type. */
export function isValidAnswer(type: unknown, options: unknown, answer: unknown): answer is QuestionAnswer {
  if (type === QuestionType.TRUE_FALSE) return typeof answer === 'boolean';
  if (type === QuestionType.SHORT_TEXT) {
    return (
      Array.isArray(answer) &&
      answer.length > 0 &&
      answer.length <= QUESTION_TEXT_MAX_COUNT &&
      answer.every(
        (text) => typeof text === 'string' && text.trim() !== '' && text.trim().length <= QUESTION_TEXT_MAX_LENGTH,
      )
    );
  }
  if (!hasOptions(type) || !Array.isArray(options)) return false;

  const optionIds = new Set(options.map((option: Partial<QuestionOption> | null) => option?.id));
  if (type === QuestionType.SINGLE_CHOICE) return typeof answer === 'string' && optionIds.has(answer);
  return (
    Array.isArray(answer) &&
    answer.length > 0 &&
    new Set(answer).size === answer.length &&
    answer.every((id) => typeof id === 'string' && optionIds.has(id))
  );
}

/** Keeps only what the type uses. */
export function toQuestionData({ type, content, options, answer }: QuestionData): QuestionData {
  return {
    type,
    content,
    options: hasOptions(type) ? options.map(({ id, label }) => ({ id, label })) : [],
    answer: type === QuestionType.SHORT_TEXT ? toAcceptedTexts(answer as string[]) : answer,
  };
}

/** Texts are compared ignoring case and surrounding spaces, so the first of equal ones is enough. */
function toAcceptedTexts(texts: string[]): string[] {
  const textByKey = new Map<string, string>();
  for (const text of texts.map((value) => value.trim())) {
    const key = text.toLowerCase();
    if (!textByKey.has(key)) textByKey.set(key, text);
  }
  return [...textByKey.values()];
}
