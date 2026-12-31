import { Injectable } from '@nestjs/common';
import { RealtimeRoomName } from '@tomato/protocol';
import { OnDomainEvent } from '@tomato/events';
import { RealtimeEvent, RealtimeRoom } from '../realtime/realtime.constants';
import { RealtimeService } from '../realtime/realtime.service';
import { SubmissionCreatedEvent, SubmissionRemovedEvent, SubmissionUpdatedEvent } from './submissions.events';
import type { SubmissionGraphChangedPayload } from '../submission-dependencies/submission-dependencies.types';
import type { SubmissionListChangedPayload, SubmissionSummaryPayload } from './submissions.types';

@Injectable()
export class SubmissionsRealtimeListener {
  constructor(private readonly realtime: RealtimeService) {}

  @OnDomainEvent(SubmissionCreatedEvent)
  onCreated({ submission }: SubmissionCreatedEvent): void {
    const { templateId } = submission.templateVersion;
    this.realtime.emit(
      RealtimeRoomName.format({ kind: RealtimeRoom.TEMPLATE, id: templateId }),
      RealtimeEvent.SUBMISSION_LIST_CHANGED,
      { templateId } satisfies SubmissionListChangedPayload,
    );
  }

  @OnDomainEvent(SubmissionUpdatedEvent)
  onUpdated({ submission }: SubmissionUpdatedEvent): void {
    const { id, templateVersion, title, updatedAt } = submission;
    this.realtime.emit(
      RealtimeRoomName.format({ kind: RealtimeRoom.TEMPLATE, id: templateVersion.templateId }),
      RealtimeEvent.SUBMISSION_VALUES,
      submission,
    );
    this.realtime.emit(
      RealtimeRoomName.format({ kind: RealtimeRoom.SUBMISSION, id }),
      RealtimeEvent.SUBMISSION_SUMMARY,
      { id, title, updatedAt } satisfies SubmissionSummaryPayload,
    );
  }

  @OnDomainEvent(SubmissionRemovedEvent)
  onRemoved({ id, templateIds }: SubmissionRemovedEvent): void {
    this.realtime.emit(
      RealtimeRoomName.format({ kind: RealtimeRoom.SUBMISSION, id }),
      RealtimeEvent.SUBMISSION_GRAPH_CHANGED,
      { id } satisfies SubmissionGraphChangedPayload,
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
