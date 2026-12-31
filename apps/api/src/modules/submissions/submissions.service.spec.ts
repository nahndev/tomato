import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import type { EventBusService } from '@tomato/events';
import type { TemplateSnapshot } from '../template-versions/template-versions.types';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SubmissionDependenciesService } from '../submission-dependencies/submission-dependencies.service';
import { WidgetType } from '../template-versions/template-versions.constants';
import { SubmissionBehaviorsService } from './submission-behaviors.service';
import { SubmissionMetaService } from './submission-meta.service';
import { SubmissionValuesService } from './submission-values.service';
import type { SubmissionsRepository } from './submissions.repository';
import type { SubmissionClocksEntity, SubmissionValuesUpdate } from './submissions.types';
import { SubmissionsService } from './submissions.service';
import { SubmissionCreatedEvent, SubmissionRemovedEvent, SubmissionUpdatedEvent } from './submissions.events';

const TEMPLATE_ID = '7d1e9a52-0c3b-4f48-8a6e-2b5c9d4e1f70';
const UNPUBLISHED_ID = 'c2b6d8f0-3e4a-4c1b-9d7e-5a8f1b2c3d4e';
const VERSION_ID = '9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b';
const MISSING_ID = 'a4c8e6b0-91d2-4a3f-b5e7-6f0d1c2b3a49';
const TEMPLATE = { name: 'Intake form' };

const CREATOR = { id: '3f2a1b0c-9d8e-4f7a-b6c5-d4e3f2a1b0c9', name: 'Ada', familyName: null };

const SNAPSHOT: TemplateSnapshot = {
  name: 'Intake',
  widgets: {
    name: { id: 'name', type: WidgetType.TEXT, label: 'Name' },
    by: { id: 'by', type: WidgetType.SUBMITTED_BY, label: 'Created By' },
    updatedAt: { id: 'updatedAt', type: WidgetType.UPDATED_AT, label: 'Updated At' },
    heading: { id: 'heading', type: WidgetType.TEXT, label: 'Heading', isSubmissionTitle: true },
    template: { id: 'template', type: WidgetType.TEMPLATE, label: 'Template Name' },
    title: { id: 'title', type: WidgetType.SUBMISSION_TITLE, label: 'Title' },
  },
  layouts: {},
  widgetToSession: {},
  sessions: {},
  links: {},
  behaviors: {},
};

class FakeRepository {
  readonly store = new Map<string, SubmissionClocksEntity>();
  updates: SubmissionValuesUpdate[] = [];

  async findMany() {
    return { items: [], total: 0 };
  }
  async findById(id: string) {
    return this.store.get(id) ?? null;
  }
  async findWithClocks(id: string) {
    return this.store.get(id) ?? null;
  }
  async findLatestVersionTemplate(templateId: string) {
    if (templateId === UNPUBLISHED_ID) return { versions: [] };
    if (templateId !== TEMPLATE_ID) return null;
    return { ...TEMPLATE, versions: [{ id: VERSION_ID, snapshot: SNAPSHOT }] };
  }
  async findCreator(userId: string) {
    return userId === CREATOR.id ? CREATOR : null;
  }
  async create(templateVersionId: string, title: string, createdById: string | null, createdAt: Date, dataDisplays: Record<string, unknown>) {
    const entity = {
      id: crypto.randomUUID(),
      templateVersionId,
      createdById,
      createdBy: createdById === CREATOR.id ? CREATOR : null,
      data: {},
      dataClocks: {},
      dataDisplays,
      title,
      givenTitle: title,
      metaClocks: {},
      createdAt,
      updatedAt: createdAt,
      templateVersion: { id: templateVersionId, templateId: TEMPLATE_ID, version: '1.0.0', snapshot: SNAPSHOT, createdAt, template: TEMPLATE },
    } as unknown as SubmissionClocksEntity;
    this.store.set(entity.id, entity);
    return entity;
  }
  async updateValues(id: string, update: SubmissionValuesUpdate) {
    this.updates.push(update);
    const current = this.store.get(id)!;
    const entity = { ...current, ...update } as SubmissionClocksEntity;
    this.store.set(id, entity);
    return entity;
  }
  async delete(id: string) {
    return this.store.delete(id) ? [TEMPLATE_ID] : [];
  }
}

describe('SubmissionsService', () => {
  let repository: FakeRepository;
  let service: SubmissionsService;
  let emit: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    repository = new FakeRepository();
    emit = vi.fn();
    const fake = repository as unknown as SubmissionsRepository;
    service = new SubmissionsService(
      fake,
      new SubmissionBehaviorsService(fake, {} as SubmissionDependenciesService),
      new SubmissionValuesService(),
      new SubmissionMetaService(),
      { emit } as unknown as EventBusService,
    );
  });

  it('creates a submission from the latest version of a template', async () => {
    const submission = await service.create({ templateId: TEMPLATE_ID }, null);

    expect(submission.templateVersionId).toBe(VERSION_ID);
    expect(submission.templateVersion.templateId).toBe(TEMPLATE_ID);
    expect(submission.dataDisplays.name.default).toEqual({ text: '' });
  });

  it('stores the title and keeps it when only values change', async () => {
    const { id, title, dataDisplays } = await service.create({ templateId: TEMPLATE_ID, title: 'Intake of Ada' }, null);
    expect(title).toBe('Intake of Ada');
    expect(dataDisplays.title.default).toEqual({ text: 'Intake of Ada' });

    await service.applyChanges(id, { name: { value: 'Ada', clock: 3 } });

    expect(repository.updates[0].title).toBe('Intake of Ada');
    expect(repository.updates[0].dataDisplays.title.default).toEqual({ text: 'Intake of Ada' });
  });

  it('takes the title from its widget, and the given one back once the widget is empty', async () => {
    const { id } = await service.create({ templateId: TEMPLATE_ID, title: 'Given' }, null);

    await service.applyChanges(id, { heading: { value: ' Order\n of Ada ', clock: 1 } });
    await service.applyChanges(id, { heading: { value: '', clock: 2 } });

    expect(repository.updates.map(({ title }) => title)).toEqual(['Order of Ada', 'Given']);
    expect(repository.updates[0].dataDisplays.title.default).toEqual({ text: 'Order of Ada' });
  });

  it('emits the created submission', async () => {
    const submission = await service.create({ templateId: TEMPLATE_ID }, null);

    expect(emit).toHaveBeenCalledWith(new SubmissionCreatedEvent(submission));
  });

  it('records who created the submission', async () => {
    const submission = await service.create({ templateId: TEMPLATE_ID }, CREATOR.id);

    expect(submission.createdById).toBe(CREATOR.id);
    expect(submission.dataDisplays.by.default).toEqual({ entity: [CREATOR.id], text: 'Ada' });
  });

  it('maps the template name from the template, not from the snapshot', async () => {
    const { id, dataDisplays } = await service.create({ templateId: TEMPLATE_ID }, null);
    expect(dataDisplays.template.default).toEqual({ text: 'Intake form' });

    await service.applyChanges(id, { name: { value: 'Ada', clock: 3 } });

    expect(repository.updates[0].dataDisplays.template.default).toEqual({ text: 'Intake form' });
  });

  it('rejects an unknown template', async () => {
    await expect(service.create({ templateId: MISSING_ID }, null)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects a template without a published version', async () => {
    await expect(service.create({ templateId: UNPUBLISHED_ID }, null)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('returns the template version with a submission', async () => {
    const { id } = await service.create({ templateId: TEMPLATE_ID }, null);

    expect((await service.get(id)).templateVersion.snapshot.name).toBe('Intake');
  });

  describe('applyChanges', () => {
    it('stores the values and refreshes the display doc', async () => {
      const { id } = await service.create({ templateId: TEMPLATE_ID }, null);

      await service.applyChanges(id, { name: { value: 'Ada', clock: 3 } });

      const { data, dataDisplays } = await service.get(id);
      expect(data).toEqual({ name: 'Ada' });
      expect(dataDisplays.name.default).toEqual({ text: 'Ada' });
    });

    it('refreshes updated-at on every stored change', async () => {
      const { id, createdAt } = await service.create({ templateId: TEMPLATE_ID }, null);

      await service.applyChanges(id, { name: { value: 'Ada', clock: 3 } });

      const [{ updatedAt, dataDisplays }] = repository.updates;
      expect(updatedAt.getTime()).toBeGreaterThanOrEqual(createdAt.getTime());
      expect(dataDisplays.updatedAt.default.date).toBe(updatedAt.getTime());
    });

    it('emits the updated submission once it is stored', async () => {
      const { id } = await service.create({ templateId: TEMPLATE_ID }, null);
      emit.mockClear();

      await service.applyChanges(id, { name: { value: 'Ada', clock: 3 } });
      await service.applyChanges(id, { name: { value: 'Stale', clock: 3 } });

      expect(emit).toHaveBeenCalledTimes(1);
      const [event] = emit.mock.calls[0] as [SubmissionUpdatedEvent];
      expect(event).toBeInstanceOf(SubmissionUpdatedEvent);
      expect(event.submission).toMatchObject({ id, data: { name: 'Ada' } });
    });

    it('skips a key whose clock has not changed', async () => {
      const { id } = await service.create({ templateId: TEMPLATE_ID }, null);
      await service.applyChanges(id, { name: { value: 'Ada', clock: 3 } });

      await service.applyChanges(id, { name: { value: 'Stale', clock: 3 } });

      expect(repository.updates).toHaveLength(1);
      expect((await service.get(id)).data).toEqual({ name: 'Ada' });
    });

    it('ignores keys that are not widgets of the template', async () => {
      const { id } = await service.create({ templateId: TEMPLATE_ID }, null);

      await service.applyChanges(id, { rogue: { value: 'x', clock: 1 } });

      expect(repository.updates).toHaveLength(0);
    });

    it('stores the title whose clock changed', async () => {
      const { id } = await service.create({ templateId: TEMPLATE_ID }, null);

      await service.applyChanges(
        id,
        {},
        { title: { value: 'Intake of Ada', clock: 2 }, updated: { value: 1, clock: 3 }, rogue: { value: 'x', clock: 1 } },
      );
      await service.applyChanges(id, {}, { title: { value: 'Stale', clock: 2 } });

      expect(repository.updates).toHaveLength(1);
      expect((await service.get(id)).title).toBe('Intake of Ada');
    });

    it('throws NotFound for an unknown submission', async () => {
      await expect(service.applyChanges(MISSING_ID, {})).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  it('removes a submission and throws NotFound for an unknown one', async () => {
    const { id } = await service.create({ templateId: TEMPLATE_ID }, null);

    await service.remove(id);

    expect(emit).toHaveBeenCalledWith(new SubmissionRemovedEvent(id, [TEMPLATE_ID]));
    await expect(service.get(id)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove(id)).rejects.toBeInstanceOf(NotFoundException);
  });
});
