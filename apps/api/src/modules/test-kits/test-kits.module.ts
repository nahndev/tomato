import { Module } from '@nestjs/common';
import { QuestionsController } from './questions.controller';
import { QuestionsRepository } from './questions.repository';
import { QuestionsService } from './questions.service';
import { TestKitsController } from './test-kits.controller';
import { TestKitsRepository } from './test-kits.repository';
import { TestKitsService } from './test-kits.service';

@Module({
  controllers: [TestKitsController, QuestionsController],
  providers: [TestKitsService, TestKitsRepository, QuestionsService, QuestionsRepository],
})
export class TestKitsModule {}
