import { describe, expect, it } from 'vitest';
import { isClientUri } from './is-client-uris.decorator';

describe('isClientUri', () => {
  it.each(['https://app.test/callback', 'https://app.test/callback?tenant=1', 'http://localhost:3000/cb', 'http://127.0.0.1:3000/cb', 'http://[::1]:3000/cb'])(
    'accepts %s',
    (uri) => expect(isClientUri(uri)).toBe(true),
  );

  it.each([
    'http://app.test/callback',
    'http://localhost.evil.test/cb',
    'https://*.app.test/callback',
    'https://app.test/callback#part',
    'https://user:secret@app.test/callback',
    'https://app.test/a b',
    'javascript:alert(1)',
    '/callback',
    '',
    null,
  ])('refuses %s', (uri) => expect(isClientUri(uri)).toBe(false));
});
