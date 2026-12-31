import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { CLEANUP_INTERVAL_MS } from './cleanup.constants';
import { CleanupRepository } from './cleanup.repository';

@Injectable()
export class CleanupService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CleanupService.name);
  private timer?: NodeJS.Timeout;

  constructor(private readonly repository: CleanupRepository) {}

  onModuleInit() {
    this.timer = setInterval(() => {
      this.repository.deleteExpired().catch((error: unknown) => this.logger.error(error));
    }, CLEANUP_INTERVAL_MS);
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }
}
