#!/usr/bin/env node
// Fills the empty IAM keys of an env file; existing values are kept.
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [file] = process.argv.slice(2);
if (!file) {
  console.error('Usage: scripts/iam-keys.mjs <env file>');
  process.exit(1);
}

const generators = {
  IAM_COOKIE_KEYS: () => randomBytes(32).toString('base64url'),
  IAM_SIGNING_KEYS: () =>
    generateKeyPairSync('rsa', { modulusLength: 2048 })
      .privateKey.export({ format: 'der', type: 'pkcs8' })
      .toString('base64'),
};

let content = readFileSync(file, 'utf8');
for (const [name, generate] of Object.entries(generators)) {
  const emptyLine = new RegExp(`^${name}=[ \\t]*$`, 'm');
  if (!emptyLine.test(content)) continue;
  content = content.replace(emptyLine, `${name}=${generate()}`);
  console.log(`Generated ${name}`);
}
writeFileSync(file, content);
