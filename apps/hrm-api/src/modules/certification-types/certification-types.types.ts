import type { CertificationType } from '../../generated/prisma/client';

export type CertificationTypeData = Pick<CertificationType, 'name'> & Partial<Pick<CertificationType, 'expiringSoonDays'>>;
