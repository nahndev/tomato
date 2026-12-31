import type { DataTableColumn } from "@tomato/ui";

export const CERTIFICATION_PAGE_SIZE = 20;
export const CERTIFICATION_NUMBER_MAX_LENGTH = 100;
export const CERTIFICATION_ISSUER_MAX_LENGTH = 200;
export const CERTIFICATION_REASON_MAX_LENGTH = 1000;

export const CertificationStatus = {
  DRAFT: "draft",
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;
export type CertificationStatus = (typeof CertificationStatus)[keyof typeof CertificationStatus];

export const CertificationValidity = {
  ACTIVE: "active",
  EXPIRING_SOON: "expiring_soon",
  EXPIRED: "expired",
  REVOKED: "revoked",
} as const;
export type CertificationValidity = (typeof CertificationValidity)[keyof typeof CertificationValidity];

/** The one status a certification shows: its validity once approved, its approval before. */
export type CertificationDisplay = Exclude<CertificationStatus, "approved"> | CertificationValidity;

export const CertificationDisplayBadge: Record<CertificationDisplay, { label: string; className: string }> = {
  [CertificationStatus.DRAFT]: { label: "Draft", className: "neutral" },
  [CertificationStatus.PENDING]: { label: "Pending", className: "info" },
  [CertificationStatus.REJECTED]: { label: "Rejected", className: "danger" },
  [CertificationValidity.ACTIVE]: { label: "Active", className: "success" },
  [CertificationValidity.EXPIRING_SOON]: { label: "Expiring soon", className: "warning" },
  [CertificationValidity.EXPIRED]: { label: "Expired", className: "danger" },
  [CertificationValidity.REVOKED]: { label: "Revoked", className: "neutral" },
};

/** Changes that need no input; rejecting and revoking ask for a reason. */
export const CertificationAction = {
  SUBMIT: "submit",
  APPROVE: "approve",
  REOPEN: "reopen",
} as const;
export type CertificationAction = (typeof CertificationAction)[keyof typeof CertificationAction];

export const CertificationReasonAction = {
  REJECT: "reject",
  REVOKE: "revoke",
} as const;
export type CertificationReasonAction = (typeof CertificationReasonAction)[keyof typeof CertificationReasonAction];

export const CertificationColumn = {
  USER: "user",
  TYPE: "type",
  NUMBER: "number",
  ISSUED_ON: "issuedOn",
  EXPIRES_ON: "expiresOn",
  STATUS: "status",
} as const;
export type CertificationColumn = (typeof CertificationColumn)[keyof typeof CertificationColumn];

const DATE_COLUMNS: DataTableColumn[] = [
  { id: CertificationColumn.ISSUED_ON, label: "ISSUED", size: { width: 2 } },
  { id: CertificationColumn.EXPIRES_ON, label: "EXPIRES", size: { width: 2 } },
  { id: CertificationColumn.STATUS, label: "STATUS", size: { width: 2 } },
];

export const USER_CERTIFICATION_COLUMNS: DataTableColumn[] = [
  { id: CertificationColumn.TYPE, label: "TYPE", size: { width: 3 } },
  { id: CertificationColumn.NUMBER, label: "NUMBER", size: { width: 2 } },
  ...DATE_COLUMNS,
];

export const DEPARTMENT_CERTIFICATION_COLUMNS: DataTableColumn[] = [
  { id: CertificationColumn.USER, label: "USER", size: { width: 3 } },
  { id: CertificationColumn.TYPE, label: "TYPE", size: { width: 3 } },
  ...DATE_COLUMNS,
];
