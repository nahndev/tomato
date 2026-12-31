import { Module } from '@nestjs/common';
import { CleanupRepository } from './cleanup.repository';
import { CleanupService } from './cleanup.service';

@Module({ providers: [CleanupRepository, CleanupService] })
export class CleanupModule {}
