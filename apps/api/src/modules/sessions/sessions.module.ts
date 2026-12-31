import { Module } from '@nestjs/common';
import { IamClient } from './iam.client';
import { SessionsRepository } from './sessions.repository';
import { SessionsService } from './sessions.service';

@Module({
  providers: [IamClient, SessionsRepository, SessionsService],
  exports: [IamClient, SessionsService],
})
export class SessionsModule {}
