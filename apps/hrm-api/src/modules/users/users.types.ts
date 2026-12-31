import type { Prisma, User } from '../../generated/prisma/client';
import type { USER_INCLUDE } from './users.constants';

export type UserData = Pick<User, 'name' | 'email'> & Partial<Pick<User, 'eid' | 'familyName' | 'tel'>>;

export type UserWithJobs = Prisma.UserGetPayload<{ include: typeof USER_INCLUDE }>;
