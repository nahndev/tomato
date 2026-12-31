import type { Prisma } from '../../generated/prisma/client';

export const CERTIFICATION_NUMBER_MAX_LENGTH = 100;
export const CERTIFICATION_ISSUER_MAX_LENGTH = 200;
export const CERTIFICATION_REASON_MAX_LENGTH = 1000;

/** Stored: the approval. */
export const CertificationStatus = {
  DRAFT: 'draft',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
} as const;
export type CertificationStatus = (typeof CertificationStatus)[keyof typeof CertificationStatus];

/** Computed, once approved. */
export const CertificationValidity = {
  ACTIVE: 'active',
  EXPIRING_SOON: 'expiring_soon',
  EXPIRED: 'expired',
  REVOKED: 'revoked',
} as const;
export type CertificationValidity = (typeof CertificationValidity)[keyof typeof CertificationValidity];

/** What a certification shows: its validity once approved, its approval before. */
export const CertificationFilter = {
  DRAFT: CertificationStatus.DRAFT,
  PENDING: CertificationStatus.PENDING,
  REJECTED: CertificationStatus.REJECTED,
  ...CertificationValidity,
} as const;
export type CertificationFilter = (typeof CertificationFilter)[keyof typeof CertificationFilter];

export const CERTIFICATION_INCLUDE = {
  type: { select: { id: true, name: true, expiringSoonDays: true } },
  user: { select: { id: true, name: true, familyName: true } },
} as const satisfies Prisma.CertificationInclude;
