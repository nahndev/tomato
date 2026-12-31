export const CERTIFICATION_TYPE_PAGE_SIZE = 20;
export const CERTIFICATION_TYPE_NAME_MAX_LENGTH = 100;
export const EXPIRING_SOON_DEFAULT_DAYS = 30;
export const EXPIRING_SOON_MIN_DAYS = 1;
export const EXPIRING_SOON_MAX_DAYS = 365;

export const CertificationTypeColumn = {
  NAME: "name",
  EXPIRING_SOON_DAYS: "expiringSoonDays",
} as const;
export type CertificationTypeColumn = (typeof CertificationTypeColumn)[keyof typeof CertificationTypeColumn];
