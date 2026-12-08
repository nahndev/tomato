import { Module } from '@nestjs/common';
import { RealtimeModule } from '../realtime/realtime.module';
import { SubmissionDependenciesModule } from '../submission-dependencies/submission-dependencies.module';
import { SubmissionBehaviorsService } from './submission-behaviors.service';
import { SubmissionMetaService } from './submission-meta.service';
import { SubmissionValuesController } from './submission-values.controller';
import { SubmissionValuesService } from './submission-values.service';
import { SubmissionsController } from './submissions.controller';
import { SubmissionsRealtimeListener } from './submissions-realtime.listener';
import { SubmissionsRepository } from './submissions.repository';
import { SubmissionsService } from './submissions.service';

@Module({
  imports: [SubmissionDependenciesModule, RealtimeModule],
  controllers: [SubmissionsController, SubmissionValuesController],
  providers: [
    SubmissionsService,
    SubmissionBehaviorsService,
    SubmissionValuesService,
    SubmissionMetaService,
    SubmissionsRepository,
    SubmissionsRealtimeListener,
  ],
  exports: [SubmissionsService],
})
export class SubmissionsModule {}
