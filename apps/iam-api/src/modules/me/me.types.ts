import type { AccountSession } from '../oauth-payloads/oauth-payloads.types';

export interface MySession extends AccountSession {
  isCurrent: boolean;
}
