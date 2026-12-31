export const DEPARTMENTS_TOPIC = 'tomato.public.departments';
export const CDC_TOPICS = [DEPARTMENTS_TOPIC];

export const CdcOperation = {
  CREATE: 'c',
  READ: 'r',
  UPDATE: 'u',
  DELETE: 'd',
} as const;
export type CdcOperation = (typeof CdcOperation)[keyof typeof CdcOperation];
