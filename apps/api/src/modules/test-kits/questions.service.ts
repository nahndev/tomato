import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { OrderQuestionsDto } from './dto/order-questions.dto';
import type { QuestionDto } from './dto/question.dto';
import { QuestionsRepository } from './questions.repository';
import type { QuestionEntity } from './questions.types';
import { toQuestionData } from './questions.utils';
import { TestKitsService } from './test-kits.service';

@Injectable()
export class QuestionsService {
  constructor(
    private readonly repository: QuestionsRepository,
    private readonly testKitsService: TestKitsService,
  ) {}

  async list(testKitId: string): Promise<QuestionEntity[]> {
    await this.testKitsService.get(testKitId);
    return this.repository.findMany(testKitId);
  }

  create(testKitId: string, dto: QuestionDto): Promise<QuestionEntity> {
    return this.repository.create(testKitId, toQuestionData(dto));
  }

  async update(testKitId: string, id: string, dto: QuestionDto): Promise<QuestionEntity> {
    const question = await this.repository.update(testKitId, id, toQuestionData(dto));
    if (!question) throw new NotFoundException();
    return question;
  }

  async reorder(testKitId: string, { questionIds }: OrderQuestionsDto): Promise<void> {
    await this.testKitsService.get(testKitId);
    if (!(await this.repository.reorder(testKitId, questionIds))) throw new ConflictException();
  }

  async remove(testKitId: string, id: string): Promise<void> {
    if (!(await this.repository.delete(testKitId, id))) throw new NotFoundException();
  }
}
