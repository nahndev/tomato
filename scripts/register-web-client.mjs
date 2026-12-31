#!/usr/bin/env node
// Registers the web as a client of IAM, from the env file of the api.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const root = fileURLToPath(new URL('..', import.meta.url));
const { WEB_URL, IAM_CLIENT_ID, IAM_CLIENT_SECRET } = parseEnv(readFileSync(`${root}/apps/api/.env`, 'utf8'));

const { status } = spawnSync('pnpm', ['--filter', '@tomato/iam-api', 'client:register'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    CLIENT_ID: IAM_CLIENT_ID,
    CLIENT_NAME: 'Tomato',
    CLIENT_SECRET: IAM_CLIENT_SECRET,
    CLIENT_REDIRECT_URI: new URL('/rest/core/auth/callback', WEB_URL).href,
    CLIENT_POST_LOGOUT_REDIRECT_URI: new URL('/', WEB_URL).href,
  },
});
process.exitCode = status ?? 1;
