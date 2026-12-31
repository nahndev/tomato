#!/usr/bin/env node
// Registers an app as a client of IAM, from the env file of its api.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const APPS = {
  web: { name: 'Tomato', envFile: 'apps/api/.env', urlKey: 'WEB_URL', callback: '/rest/core/auth/callback' },
  hrm: { name: 'Tomato HRM', envFile: 'apps/hrm-api/.env', urlKey: 'HRM_WEB_URL', callback: '/rest/auth/callback' },
};

const app = APPS[process.argv[2]];
if (!app) {
  console.error(`Usage: scripts/register-client.mjs <${Object.keys(APPS).join('|')}>`);
  process.exit(1);
}

const root = fileURLToPath(new URL('..', import.meta.url));
const env = parseEnv(readFileSync(`${root}/${app.envFile}`, 'utf8'));

const { status } = spawnSync('pnpm', ['--filter', '@tomato/iam-api', 'client:register'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    CLIENT_ID: env.IAM_CLIENT_ID,
    CLIENT_NAME: app.name,
    CLIENT_SECRET: env.IAM_CLIENT_SECRET,
    CLIENT_REDIRECT_URI: new URL(app.callback, env[app.urlKey]).href,
    CLIENT_POST_LOGOUT_REDIRECT_URI: new URL('/', env[app.urlKey]).href,
  },
});
process.exitCode = status ?? 1;
