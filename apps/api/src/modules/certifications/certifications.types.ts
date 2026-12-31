import type { Certification, Prisma } from '../../generated/prisma/client';
import type { CERTIFICATION_INCLUDE, CertificationValidity } from './certifications.constants';

export type CertificationData = Pick<Certification, 'typeId' | 'issuedOn'> &
  Partial<Pick<Certification, 'number' | 'issuer' | 'expiresOn'>>;

export type CertificationRecord = Prisma.CertificationGetPayload<{ include: typeof CERTIFICATION_INCLUDE }>;

/** `validity` is null until the approval. */
export type CertificationWithValidity = CertificationRecord & { validity: CertificationValidity | null };

export interface CertificationOwner {
  departmentId: string;
  userId: string;
}
