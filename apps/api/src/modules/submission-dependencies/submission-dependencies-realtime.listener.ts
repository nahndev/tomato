import { Injectable } from '@nestjs/common';
import { RealtimeRoomName } from '@tomato/protocol';
import { OnDomainEvent } from '@tomato/events';
import { RealtimeEvent, RealtimeRoom } from '../realtime/realtime.constants';
import { RealtimeService } from '../realtime/realtime.service';
import { SubmissionDependenciesChangedEvent } from './submission-dependencies.events';
import type { SubmissionListChangedPayload } from '../submissions/submissions.types';
import type { SubmissionGraphChangedPayload } from './submission-dependencies.types';

@Injectable()
export class SubmissionDependenciesRealtimeListener {
  constructor(private readonly realtime: RealtimeService) {}

  @OnDomainEvent(SubmissionDependenciesChangedEvent)
  onChanged({ sourceId, templateIds }: SubmissionDependenciesChangedEvent): void {
    this.realtime.emit(
      RealtimeRoomName.format({ kind: RealtimeRoom.SUBMISSION, id: sourceId }),
      RealtimeEvent.SUBMISSION_GRAPH_CHANGED,
      { id: sourceId } satisfies SubmissionGraphChangedPayload,
    );
    for (const templateId of templateIds) {
      this.realtime.emit(
        RealtimeRoomName.format({ kind: RealtimeRoom.TEMPLATE, id: templateId }),
        RealtimeEvent.SUBMISSION_LIST_CHANGED,
        { templateId } satisfies SubmissionListChangedPayload,
      );
    }
  }
}
