import type { Prisma } from '../../generated/prisma/client';

export const SUBMISSION_TITLE_MAX_LENGTH = 200;
export const SUBMISSION_INCLUDE = { templateVersion: { select: { templateId: true } } } satisfies Prisma.SubmissionInclude;
export const SUBMISSION_DETAIL_INCLUDE = { templateVersion: true } satisfies Prisma.SubmissionInclude;
export const SUBMISSION_CREATOR_SELECT = { id: true, name: true, familyName: true } satisfies Prisma.UserSelect;
export const SUBMISSION_CLOCKS_INCLUDE = {
  templateVersion: { include: { template: { select: { name: true } } } },
  createdBy: { select: SUBMISSION_CREATOR_SELECT },
} satisfies Prisma.SubmissionInclude;
export const SUBMISSION_OMIT = { dataClocks: true, givenTitle: true, metaClocks: true } satisfies Prisma.SubmissionOmit;
export const LATEST_TEMPLATE_VERSION_INCLUDE = {
  versions: { orderBy: { createdAt: 'desc' }, take: 1 },
} satisfies Prisma.TemplateInclude;
export const UPDATED_SUBMISSION_SELECT = {
  id: true,
  templateVersion: { select: { templateId: true } },
  data: true,
  dataDisplays: true,
  title: true,
  updatedAt: true,
} satisfies Prisma.SubmissionSelect;
