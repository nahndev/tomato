import type { Prisma } from '../../generated/prisma/client';

export const AVATAR_MAX_SIZE = 5 * 1024 * 1024;
export const USER_EID_MAX_LENGTH = 50;
export const USER_TEL_PATTERN = /^\+?[0-9][0-9 ()-]{2,31}$/;
export const USER_ADDRESS_MAX_COUNT = 10;
export const USER_ADDRESS_FIELD_MAX_LENGTH = 200;
export const USER_POSTAL_CODE_MAX_LENGTH = 20;
export const USER_PIN_MAX_COUNT = 50;
export const USER_PIN_FIELD_MAX_LENGTH = 500;

export const EMAIL_MAX_LENGTH = 254;

export const USER_INCLUDE = {
  addresses: { orderBy: { position: 'asc' } },
  roles: {
    select: { roleId: true, role: { select: { name: true, color: true } } },
    orderBy: { role: { name: 'asc' } },
  },
  jobs: { select: { job: { select: { id: true, name: true } } }, orderBy: { job: { name: 'asc' } } },
} satisfies Prisma.UserInclude;
