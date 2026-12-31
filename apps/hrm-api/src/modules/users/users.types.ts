import type { User } from '../../generated/prisma/client';

export type UserData = Pick<User, 'name' | 'email'> & Partial<Pick<User, 'eid' | 'familyName' | 'tel'>>;
