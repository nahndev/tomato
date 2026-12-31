import { describe, expect, it } from 'vitest';
import { CertificationFilter, CertificationStatus, CertificationValidity } from './certifications.constants';
import { getFilterWhere, getValidity } from './certifications.utils';

const TODAY = new Date('2026-12-31');
const createCertification = (expiresOn: string | null) => ({
  status: CertificationStatus.APPROVED as string,
  revokedAt: null as Date | null,
  expiresOn: expiresOn ? new Date(expiresOn) : null,
  type: { id: 'type', name: 'First aid', expiringSoonDays: 30 },
});

describe('getValidity', () => {
  it.each([
    [null, CertificationValidity.ACTIVE],
    ['2027-01-31', CertificationValidity.ACTIVE],
    ['2027-01-30', CertificationValidity.EXPIRING_SOON],
    ['2026-12-31', CertificationValidity.EXPIRING_SOON],
    ['2026-12-30', CertificationValidity.EXPIRED],
  ])('expiring on %s is %s', (expiresOn, validity) => {
    expect(getValidity(createCertification(expiresOn), TODAY)).toBe(validity);
  });

  it('is revoked before anything else', () => {
    const revokedAt = new Date();
    expect(getValidity({ ...createCertification('2026-12-30'), revokedAt }, TODAY)).toBe(CertificationValidity.REVOKED);
  });

  it.each([CertificationStatus.DRAFT, CertificationStatus.PENDING, CertificationStatus.REJECTED])(
    'has none while %s',
    (status) => {
      expect(getValidity({ ...createCertification('2026-12-30'), status }, TODAY)).toBeNull();
    },
  );
});

describe('getFilterWhere', () => {
  it('uses the days of each type', () => {
    expect(getFilterWhere(CertificationFilter.EXPIRING_SOON, TODAY, [30, 1])).toEqual({
      status: CertificationStatus.APPROVED,
      revokedAt: null,
      OR: [
        { type: { expiringSoonDays: 30 }, expiresOn: { gte: TODAY, lte: new Date('2027-01-30') } },
        { type: { expiringSoonDays: 1 }, expiresOn: { gte: TODAY, lte: new Date('2027-01-01') } },
      ],
    });
  });
});
