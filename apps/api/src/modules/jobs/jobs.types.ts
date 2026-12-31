import type { Job } from '../../generated/prisma/client';

export type JobData = Pick<Job, 'name'>;
