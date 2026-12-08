import { z } from 'zod';

const requiredString = z.string().min(1);

export const envSchema = z.object({
  PORT: z.coerce.number().int().positive(),
  DATABASE_URL: requiredString,
  COLLAB_URL: z.url(),
  STORAGE_URL: z.url(),
  AUTH_SECRET: z.string().min(32),
  INTERNAL_API_KEY: z.string().min(16),
});

export type Env = z.infer<typeof envSchema>;
