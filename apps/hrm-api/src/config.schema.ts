import { z } from 'zod';

const requiredString = z.string().min(1);
const httpOrigin = z.url({ protocol: /^https?$/ }).transform((value) => new URL(value).origin);

export const envSchema = z.object({
  HRM_API_PORT: z.coerce.number().int().positive(),
  DATABASE_URL: requiredString,
  /** Encrypts the IAM tokens of the sessions. */
  AUTH_SECRET: z.string().min(32),
  /** Origin browsers open the HRM on. */
  HRM_WEB_URL: httpOrigin,
  IAM_ISSUER: httpOrigin,
  IAM_CLIENT_ID: requiredString,
  IAM_CLIENT_SECRET: z.string().min(32),
  KAFKA_BROKERS: requiredString.transform((value) => value.split(',').map((broker) => broker.trim())),
  KAFKA_GROUP_ID: requiredString,
  KAFKA_RETRIES: z.union([
    z.literal('Infinity').transform(() => Number.POSITIVE_INFINITY),
    z.coerce.number().int().nonnegative(),
  ]),
});

export type Env = z.infer<typeof envSchema>;
