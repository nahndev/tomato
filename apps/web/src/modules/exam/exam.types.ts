import type { QuestionType } from "./exam.constants";
import type { QuestionInput } from "./exam.schemas";

export interface TestKit {
  id: string;
  name: string;
  typeCounts: Record<QuestionType, number>;
}

export type Question = QuestionInput & { id: string };
