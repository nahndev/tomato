import { hash, verify } from '@node-rs/argon2';
import { createHash, randomBytes } from 'node:crypto';

// argon2id with the library defaults (19 MiB, 2 passes), the OWASP minimum.
export const hashPassword = (password: string) => hash(password);

export const isPasswordMatching = (passwordHash: string, password: string) => verify(passwordHash, password);

export const generateSecret = () => randomBytes(32).toString('base64url');

/** For random secrets only: a password needs `hashPassword`. */
export const hashSecret = (secret: string) => createHash('sha256').update(secret).digest('hex');
