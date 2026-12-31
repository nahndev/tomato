import { z } from 'zod';
import { CdcOperation } from './cdc.constants';

const departmentRowSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  /** Debezium sends a `timestamp(3)` as epoch milliseconds. */
  deleted_at: z
    .number()
    .nullish()
    .transform((value) => (typeof value === 'number' ? new Date(value) : null)),
});

export const departmentEventSchema = z.discriminatedUnion('op', [
  z.object({
    op: z.enum([CdcOperation.CREATE, CdcOperation.READ, CdcOperation.UPDATE]),
    after: departmentRowSchema,
  }),
  z.object({ op: z.literal(CdcOperation.DELETE), before: z.object({ id: z.uuid() }) }),
]);
