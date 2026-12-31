import type { Prisma } from '../../generated/prisma/client';

export const ValueType = {
  DEFAULT: 'default',
  DATE: 'date',
  TIME: 'time',
} as const;
export type ValueType = (typeof ValueType)[keyof typeof ValueType];

export const DisplayType = {
  TEXT: 'text',
  DATE: 'date',
  TIME: 'time',
  DATETIME: 'datetime',
  NUMBER: 'number',
} as const;
export type DisplayType = (typeof DisplayType)[keyof typeof DisplayType];

export const BOARD_NAME_MAX_LENGTH = 100;

export const BOARD_TEMPLATE_INCLUDE = {
  template: { include: { versions: { orderBy: { createdAt: 'desc' }, take: 1 } } },
} satisfies Prisma.BoardTemplateInclude;

export const BOARD_INCLUDE = {
  templates: { orderBy: { template: { createdAt: 'asc' } }, include: BOARD_TEMPLATE_INCLUDE },
} satisfies Prisma.BoardInclude;
