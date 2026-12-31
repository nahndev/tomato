import type { Prisma } from '../../generated/prisma/client';
import { CertificationFilter, CertificationStatus, CertificationValidity } from './certifications.constants';
import type { CertificationRecord } from './certifications.types';

/** Midnight UTC, like the values of a `date` column. */
export function getToday(): Date {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return today;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

/** Must follow the same rule as `getFilterWhere`. */
export function getValidity(
  { status, revokedAt, expiresOn, type }: Pick<CertificationRecord, 'status' | 'revokedAt' | 'expiresOn' | 'type'>,
  today: Date,
): CertificationValidity | null {
  if (status !== CertificationStatus.APPROVED) return null;
  if (revokedAt) return CertificationValidity.REVOKED;
  if (!expiresOn) return CertificationValidity.ACTIVE;
  if (expiresOn < today) return CertificationValidity.EXPIRED;
  return expiresOn <= addDays(today, type.expiringSoonDays)
    ? CertificationValidity.EXPIRING_SOON
    : CertificationValidity.ACTIVE;
}

/**
 * Must follow the same rule as `getValidity`. Prisma cannot add the days of the type to a date in a query,
 * so there is one condition for each distinct `expiringSoonDays`.
 */
export function getFilterWhere(
  filter: CertificationFilter,
  today: Date,
  expiringSoonDays: number[],
): Prisma.CertificationWhereInput {
  const approved = { status: CertificationStatus.APPROVED, revokedAt: null };

  switch (filter) {
    case CertificationFilter.REVOKED:
      return { status: CertificationStatus.APPROVED, revokedAt: { not: null } };
    case CertificationFilter.EXPIRED:
      return { ...approved, expiresOn: { lt: today } };
    case CertificationFilter.EXPIRING_SOON:
      return {
        ...approved,
        OR: expiringSoonDays.map((days) => ({
          type: { expiringSoonDays: days },
          expiresOn: { gte: today, lte: addDays(today, days) },
        })),
      };
    case CertificationFilter.ACTIVE:
      return {
        ...approved,
        OR: [
          { expiresOn: null },
          ...expiringSoonDays.map((days) => ({
            type: { expiringSoonDays: days },
            expiresOn: { gt: addDays(today, days) },
          })),
        ],
      };
    default:
      return { status: filter };
  }
}
