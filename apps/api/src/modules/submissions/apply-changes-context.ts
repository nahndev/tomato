import { BadRequestException } from '@nestjs/common';
import { ErrorCode } from '../../common';
import type { Template } from '../../generated/prisma/client';
import type { TemplateSnapshot, TemplateVersionEntity } from '../template-versions/template-versions.types';
import { SubmissionDocMetaKey } from './submissions.constants';
import type { SubmissionClocksEntity, SubmissionCreator } from './submissions.types';

type ApplyChangesSource = Pick<SubmissionClocksEntity, 'createdAt' | 'updatedAt'> &
  Partial<Pick<SubmissionClocksEntity, 'id' | 'data' | 'dataClocks' | 'givenTitle' | 'metaClocks' | 'createdBy'>> & {
    templateVersion: Pick<TemplateVersionEntity, 'snapshot'> & { template: Pick<Template, 'name'> };
  };

export class ApplyChangesContext {
  private readonly id?: string;
  private readonly data: Record<string, unknown>;
  private readonly dataClocks: Record<string, number>;
  private givenTitle: string;
  private readonly metaClocks: Record<string, number>;
  private readonly createdAt: Date;
  private readonly updatedAt: Date;
  private readonly createdBy: SubmissionCreator | null;
  private readonly snapshot: TemplateSnapshot;
  private readonly templateName: string;

  constructor(entity: ApplyChangesSource) {
    this.id = entity.id;
    this.data = { ...entity.data };
    this.dataClocks = { ...entity.dataClocks };
    this.givenTitle = entity.givenTitle ?? '';
    this.metaClocks = { ...entity.metaClocks };
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;
    this.createdBy = entity.createdBy ?? null;
    this.snapshot = entity.templateVersion.snapshot;
    this.templateName = entity.templateVersion.template.name;
  }

  getId(): string {
    if (!this.id) throw new Error('ApplyChangesContext has no submission id');
    return this.id;
  }

  setValue(widgetId: string, value: unknown, clock: number): void {
    this.data[widgetId] = value;
    this.dataClocks[widgetId] = clock;
  }

  setGivenTitle(title: string, clock: number): void {
    this.givenTitle = title;
    this.metaClocks[SubmissionDocMetaKey.TITLE] = clock;
  }

  getGivenTitle(): string {
    return this.givenTitle;
  }

  getMetaClocks(): Record<string, number> {
    return this.metaClocks;
  }

  getData(): Record<string, unknown> {
    return this.data;
  }

  getArrayValue(widgetId: string | undefined): unknown[] {
    if (!widgetId) return [];
    const value = this.data[widgetId];
    if (value === undefined || value === null) return [];
    if (!Array.isArray(value)) {
      throw new BadRequestException({ details: { [widgetId]: [ErrorCode.VALIDATION_FAILED] } });
    }
    return value;
  }

  getDataClocks(): Record<string, number> {
    return this.dataClocks;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }

  getCreatedBy(): SubmissionCreator | null {
    return this.createdBy;
  }

  getSnapshot(): TemplateSnapshot {
    return this.snapshot;
  }

  getTemplateName(): string {
    return this.templateName;
  }
}
