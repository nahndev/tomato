import type { Prisma } from '../../generated/prisma/client';

export const TEMPLATE_NAME_MAX_LENGTH = 100;
export const TEMPLATE_DESCRIPTION_MAX_LENGTH = 500;
export const TEMPLATE_PREVIEW_IMAGE_URL_MAX_LENGTH = 2048;

export const TEMPLATE_LIST_INCLUDE = {
  versions: { orderBy: { createdAt: 'desc' }, take: 1, select: { version: true } },
} satisfies Prisma.TemplateInclude;
