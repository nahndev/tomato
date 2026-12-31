export const RealtimeEvent = {
  SUBMISSION_VALUES: 'submission.values',
  SUBMISSION_SUMMARY: 'submission.summary',
  SUBMISSION_GRAPH_CHANGED: 'submission.graph-changed',
  SUBMISSION_LIST_CHANGED: 'submission.list-changed',
} as const;
export type RealtimeEvent = (typeof RealtimeEvent)[keyof typeof RealtimeEvent];

export const RealtimeRoom = {
  TEMPLATE: 'template',
  SUBMISSION: 'submission',
} as const;
export type RealtimeRoom = (typeof RealtimeRoom)[keyof typeof RealtimeRoom];

export const REALTIME_ROOM_SEPARATOR = ':';
export const REALTIME_ROOMS_SEPARATOR = ',';

export const REALTIME_ROOM_PATTERN = new RegExp(
  `^(${Object.values(RealtimeRoom).join('|')})${REALTIME_ROOM_SEPARATOR}[0-9a-f-]{36}$`,
);

// Keeps idle streams open behind proxies that time them out (Next.js rewrites cut at 30 s).
export const REALTIME_HEARTBEAT_MS = 15_000;
export const REALTIME_HEARTBEAT_EVENT = 'ping';
