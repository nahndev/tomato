import { z } from 'zod';

const requiredString = z.string().min(1);
const httpOrigin = z.url({ protocol: /^https?$/ }).transform((value) => new URL(value).origin);

export const envSchema = z.object({
  PORT: z.coerce.number().int().positive(),
  DATABASE_URL: requiredString,
  COLLAB_URL: z.url(),
  STORAGE_URL: z.url(),
  /** Encrypts the IAM tokens of the sessions. */
  AUTH_SECRET: z.string().min(32),
  INTERNAL_API_KEY: z.string().min(16),
  /** Origin browsers open the web app on. */
  WEB_URL: httpOrigin,
  IAM_ISSUER: httpOrigin,
  IAM_CLIENT_ID: requiredString,
  IAM_CLIENT_SECRET: z.string().min(32),
});

export type Env = z.infer<typeof envSchema>;
