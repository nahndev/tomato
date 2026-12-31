import type { Submission, Template, User } from '../../generated/prisma/client';
import type { TemplateVersionEntity } from '../template-versions/template-versions.types';
import type { DisplayBucket } from './submissions.constants';

export type SubmissionDisplayValue = Partial<Record<DisplayBucket, unknown>>;

/** widgetId → value property → display buckets */
export type SubmissionDisplayDoc = Record<string, Record<string, SubmissionDisplayValue>>;

export interface SubmissionValueEntry {
  value: unknown;
  clock: number;
}

export type SubmissionValueEntries = Record<string, SubmissionValueEntry>;

type SubmissionValues = Omit<Submission, 'data' | 'dataClocks' | 'dataDisplays' | 'givenTitle' | 'metaClocks'> & {
  data: Record<string, unknown>;
  dataDisplays: SubmissionDisplayDoc;
};

export type UpdatedSubmissionEntity = Pick<SubmissionValues, 'id' | 'data' | 'dataDisplays' | 'title' | 'updatedAt'> & {
  templateVersion: { templateId: string };
};

/** `versions` holds only the newest published version, empty until the template is published. */
export type LatestVersionTemplate = Template & { versions: TemplateVersionEntity[] };

export type SubmissionSummaryPayload = Pick<UpdatedSubmissionEntity, 'id' | 'title' | 'updatedAt'>;

export interface SubmissionListChangedPayload {
  templateId: string;
}

export type SubmissionEntity = SubmissionValues & { templateVersion: { templateId: string } };

export type SubmissionDetailEntity = SubmissionValues & { templateVersion: TemplateVersionEntity };

export type SubmissionCreator = Pick<User, 'id' | 'name' | 'familyName'>;

export type SubmissionClocksEntity = Omit<SubmissionDetailEntity, 'templateVersion'> & {
  templateVersion: TemplateVersionEntity & { template: Pick<Template, 'name'> };
  dataClocks: Record<string, number>;
  givenTitle: string;
  metaClocks: Record<string, number>;
  createdBy: SubmissionCreator | null;
};

export interface SubmissionValuesUpdate {
  data: Record<string, unknown>;
  dataClocks: Record<string, number>;
  dataDisplays: SubmissionDisplayDoc;
  title: string;
  givenTitle: string;
  metaClocks: Record<string, number>;
  updatedAt: Date;
}

export interface SubmissionRange {
  startWidget: string;
  endWidget: string | null;
  from: number;
  to: number;
}

export interface SubmissionFilter {
  templateId: string;
  range?: SubmissionRange;
}
