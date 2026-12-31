import { createPrivateKey } from 'node:crypto';
import { z } from 'zod';

const requiredString = z.string().min(1);

const keyList = requiredString.transform((value) => value.split(',').map((key) => key.trim()));

// Base64 of a PKCS#8 DER private key.
const signingKey = z.string().transform((value, context) => {
  try {
    const key = createPrivateKey({ key: Buffer.from(value, 'base64'), format: 'der', type: 'pkcs8' });
    if (key.asymmetricKeyType !== 'rsa') throw new TypeError('not RSA');
    return { ...key.export({ format: 'jwk' }), kty: 'RSA' as const, alg: 'RS256' as const, use: 'sig' };
  } catch {
    context.addIssue({ code: 'custom', message: 'must be a base64 PKCS#8 RSA private key' });
    return z.NEVER;
  }
});

export const envSchema = z.object({
  IAM_PORT: z.coerce.number().int().positive(),
  DATABASE_URL: requiredString,
  /** Origin of `iam-web`, which proxies this app. */
  IAM_ISSUER: z.url({ protocol: /^https?$/ }).transform((value) => new URL(value).origin),
  /** The first key signs; the others are still accepted. */
  IAM_COOKIE_KEYS: keyList.pipe(z.array(z.string().min(32))),
  IAM_SIGNING_KEYS: keyList.pipe(z.array(signingKey)),
});

export type Env = z.infer<typeof envSchema>;
