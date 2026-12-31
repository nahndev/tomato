import type { TestKit } from '../../generated/prisma/client';
import type { QuestionType } from './questions.constants';

export type QuestionTypeCounts = Record<QuestionType, number>;

export type TestKitEntity = TestKit & { typeCounts: QuestionTypeCounts };
