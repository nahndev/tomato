export const RealtimeRoom = {
  TEMPLATE: 'template',
  SUBMISSION: 'submission',
} as const;
export type RealtimeRoom = (typeof RealtimeRoom)[keyof typeof RealtimeRoom];

export const REALTIME_ROOM_SEPARATOR = ':';
