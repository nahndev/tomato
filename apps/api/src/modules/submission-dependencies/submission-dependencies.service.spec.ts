import { NotFoundException } from '@nestjs/common';
import type { EventBusService } from '@tomato/events';
import { describe, expect, it, vi } from 'vitest';
import { SubmissionDependenciesChangedEvent } from './submission-dependencies.events';
import type { SubmissionDependenciesRepository } from './submission-dependencies.repository';
import { SubmissionDependenciesService } from './submission-dependencies.service';
import type { SubmissionGraph } from './submission-dependencies.types';

const SUBMISSION_ID = '3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b';
const MISSING_ID = 'a4c8e6b0-91d2-4a3f-b5e7-6f0d1c2b3a49';

function createService(graphs: Record<string, SubmissionGraph>, changes = 0, emit = vi.fn()) {
  const repository = {
    async findGraph(submissionId: string) {
      return graphs[submissionId] ?? { nodes: [], edges: [] };
    },
    async deleteReferencedExcept() {
      return changes ? [REMOVED_TEMPLATE_ID] : [];
    },
    async createReferDependencies() {
      return changes;
    },
  };
  return new SubmissionDependenciesService(
    repository as unknown as SubmissionDependenciesRepository,
    { emit } as unknown as EventBusService,
  );
}

const REMOVED_TEMPLATE_ID = '5c4d3e2f-1a0b-4c9d-8e7f-6a5b4c3d2e1f';
const TARGET_VERSION = { id: MISSING_ID, templateId: '7d1e9a52-0c3b-4f48-8a6e-2b5c9d4e1f70' };

describe('SubmissionDependenciesService', () => {
  it('returns the graph of a submission', async () => {
    const graph = { nodes: [{ id: SUBMISSION_ID, title: '' }], edges: [] };

    expect(await createService({ [SUBMISSION_ID]: graph }).getGraph(SUBMISSION_ID)).toBe(graph);
  });

  it('throws NotFound for an unknown submission', async () => {
    await expect(createService({}).getGraph(MISSING_ID)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('emits a change of the source with the templates of the deleted or created targets', async () => {
    const emit = vi.fn();
    const service = createService({}, 1, emit);

    await service.deleteReferencedExcept(SUBMISSION_ID, 'refer', []);
    await service.createReferDependencies(SUBMISSION_ID, 'refer', ['key'], TARGET_VERSION);

    expect(emit.mock.calls).toEqual([
      [new SubmissionDependenciesChangedEvent(SUBMISSION_ID, [REMOVED_TEMPLATE_ID])],
      [new SubmissionDependenciesChangedEvent(SUBMISSION_ID, [TARGET_VERSION.templateId])],
    ]);
  });

  it('emits nothing when no dependency changed', async () => {
    const emit = vi.fn();
    const service = createService({}, 0, emit);

    await service.deleteReferencedExcept(SUBMISSION_ID, 'refer', ['key']);
    await service.createReferDependencies(SUBMISSION_ID, 'refer', ['key'], TARGET_VERSION);

    expect(emit).not.toHaveBeenCalled();
  });
});
