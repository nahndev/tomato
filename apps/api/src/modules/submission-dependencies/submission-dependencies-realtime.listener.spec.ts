import { describe, expect, it, vi } from 'vitest';
import { RealtimeEvent } from '../realtime/realtime.constants';
import type { RealtimeService } from '../realtime/realtime.service';
import { SubmissionDependenciesRealtimeListener } from './submission-dependencies-realtime.listener';
import { SubmissionDependenciesChangedEvent } from './submission-dependencies.events';

const SUBMISSION_ID = '0b6f5c1e-2d3a-4e7f-9a8b-1c2d3e4f5a60';
const TEMPLATE_ID = '3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b';

describe('SubmissionDependenciesRealtimeListener', () => {
  it('tells the source submission its graph changed and the target templates their list changed', () => {
    const emit = vi.fn();
    const listener = new SubmissionDependenciesRealtimeListener({ emit } as unknown as RealtimeService);

    listener.onChanged(new SubmissionDependenciesChangedEvent(SUBMISSION_ID, [TEMPLATE_ID]));

    expect(emit.mock.calls).toEqual([
      [`submission:${SUBMISSION_ID}`, RealtimeEvent.SUBMISSION_GRAPH_CHANGED, { id: SUBMISSION_ID }],
      [`template:${TEMPLATE_ID}`, RealtimeEvent.SUBMISSION_LIST_CHANGED, { templateId: TEMPLATE_ID }],
    ]);
  });
});
