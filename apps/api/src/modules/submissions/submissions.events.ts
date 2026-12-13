import { DomainEvent } from '@tomato/events';
import type { SubmissionEntity, UpdatedSubmissionEntity } from './submissions.types';

export class SubmissionCreatedEvent extends DomainEvent {
  constructor(readonly submission: SubmissionEntity) {
    super();
  }
}

export class SubmissionUpdatedEvent extends DomainEvent {
  constructor(readonly submission: UpdatedSubmissionEntity) {
    super();
  }
}

export class SubmissionRemovedEvent extends DomainEvent {
  constructor(
    readonly id: string,
    readonly templateIds: string[],
  ) {
    super();
  }
}
