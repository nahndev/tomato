import type { Question } from '../../generated/prisma/client';
import type { QuestionType } from './questions.constants';

export interface QuestionOption {
  id: string;
  label: string;
}

/**
 * By type: the id of an option (single choice), ids of options (multiple choice),
 * a boolean (true / false) or the accepted texts (short text).
 */
export type QuestionAnswer = string | string[] | boolean;

export interface QuestionData {
  type: QuestionType;
  content: string;
  options: QuestionOption[];
  answer: QuestionAnswer;
}

export type QuestionEntity = Omit<Question, keyof QuestionData> & QuestionData;
