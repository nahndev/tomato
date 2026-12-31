import type { Department } from '../../generated/prisma/client';

export type SyncedDepartment = Pick<Department, 'id' | 'name' | 'deletedAt'>;
