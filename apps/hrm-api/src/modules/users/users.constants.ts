import type { Prisma } from '../../generated/prisma/client';

export const USER_EID_MAX_LENGTH = 50;
export const USER_TEL_PATTERN = /^\+?[0-9][0-9 ()-]{2,31}$/;
export const EMAIL_MAX_LENGTH = 254;
export const USER_MAX_JOBS = 50;

export const USER_INCLUDE = {
  jobs: { select: { job: { select: { id: true, name: true } } }, orderBy: { job: { name: 'asc' } } },
} as const satisfies Prisma.UserInclude;
