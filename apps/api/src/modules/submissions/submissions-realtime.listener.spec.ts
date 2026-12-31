import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RealtimeEvent } from '../realtime/realtime.constants';
import type { RealtimeService } from '../realtime/realtime.service';
import { SubmissionsRealtimeListener } from './submissions-realtime.listener';
import { SubmissionCreatedEvent, SubmissionRemovedEvent, SubmissionUpdatedEvent } from './submissions.events';
import type { SubmissionEntity, UpdatedSubmissionEntity } from './submissions.types';

const SUBMISSION_ID = '0b6f5c1e-2d3a-4e7f-9a8b-1c2d3e4f5a60';
const TEMPLATE_ID = '3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b';
const OTHER_TEMPLATE_ID = '5c4d3e2f-1a0b-4c9d-8e7f-6a5b4c3d2e1f';
const UPDATED_AT = new Date('2026-11-13T00:00:00Z');

const SUBMISSION: UpdatedSubmissionEntity = {
  id: SUBMISSION_ID,
  templateVersion: { templateId: TEMPLATE_ID },
  data: { name: 'Ada' },
  dataDisplays: {},
  title: 'Intake of Ada',
  updatedAt: UPDATED_AT,
};

describe('SubmissionsRealtimeListener', () => {
  let emit: ReturnType<typeof vi.fn>;
  let listener: SubmissionsRealtimeListener;

  beforeEach(() => {
    emit = vi.fn();
    listener = new SubmissionsRealtimeListener({ emit } as unknown as RealtimeService);
  });

  it('tells the template its submission list changed when a submission is created', () => {
    listener.onCreated(new SubmissionCreatedEvent({ ...SUBMISSION } as unknown as SubmissionEntity));

    expect(emit.mock.calls).toEqual([
      [`template:${TEMPLATE_ID}`, RealtimeEvent.SUBMISSION_LIST_CHANGED, { templateId: TEMPLATE_ID }],
    ]);
  });

  it('sends the full values to the template and the summary to the submission', () => {
    listener.onUpdated(new SubmissionUpdatedEvent(SUBMISSION));

    expect(emit.mock.calls).toEqual([
      [`template:${TEMPLATE_ID}`, RealtimeEvent.SUBMISSION_VALUES, SUBMISSION],
      [
        `submission:${SUBMISSION_ID}`,
        RealtimeEvent.SUBMISSION_SUMMARY,
        { id: SUBMISSION_ID, title: 'Intake of Ada', updatedAt: UPDATED_AT },
      ],
    ]);
  });

  it('tells a removed submission its graph changed and every template of a removed row its list changed', () => {
    listener.onRemoved(new SubmissionRemovedEvent(SUBMISSION_ID, [TEMPLATE_ID, OTHER_TEMPLATE_ID]));

    expect(emit.mock.calls).toEqual([
      [`submission:${SUBMISSION_ID}`, RealtimeEvent.SUBMISSION_GRAPH_CHANGED, { id: SUBMISSION_ID }],
      [`template:${TEMPLATE_ID}`, RealtimeEvent.SUBMISSION_LIST_CHANGED, { templateId: TEMPLATE_ID }],
      [`template:${OTHER_TEMPLATE_ID}`, RealtimeEvent.SUBMISSION_LIST_CHANGED, { templateId: OTHER_TEMPLATE_ID }],
    ]);
  });
});
