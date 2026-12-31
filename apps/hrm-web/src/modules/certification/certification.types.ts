import type { CertificationStatus, CertificationValidity } from "./certification.constants";

export interface Certification {
  id: string;
  user: { id: string; name: string; familyName: string | null };
  type: { id: string; name: string };
  number: string | null;
  issuer: string | null;
  issuedOn: string;
  /** Last valid day. */
  expiresOn: string | null;
  status: CertificationStatus;
  /** Null until the approval. */
  validity: CertificationValidity | null;
  rejectReason: string | null;
  revokeReason: string | null;
  submittedAt: string | null;
  submittedBy: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  revokedAt: string | null;
  revokedBy: string | null;
}
