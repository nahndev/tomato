import { apiClient } from "@/shared/lib/api-client";
import type { PaginatedResponse } from "@/shared/types/api.types";
import {
  CERTIFICATION_PAGE_SIZE,
  type CertificationAction,
  type CertificationDisplay,
  type CertificationReasonAction,
} from "../certification.constants";
import type { CertificationInput } from "../certification.schemas";
import type { Certification } from "../certification.types";

const getDepartmentUrl = (departmentId: string) => `/departments/${encodeURIComponent(departmentId)}`;

const getUserCertificationsUrl = (departmentId: string, userId: string) =>
  `${getDepartmentUrl(departmentId)}/users/${encodeURIComponent(userId)}/certifications`;

const getCertificationUrl = (departmentId: string, { id, user }: Certification) =>
  `${getUserCertificationsUrl(departmentId, user.id)}/${id}`;

export async function listUserCertifications(
  departmentId: string,
  userId: string,
  page: number,
): Promise<PaginatedResponse<Certification>> {
  const { data } = await apiClient.get<PaginatedResponse<Certification>>(
    getUserCertificationsUrl(departmentId, userId),
    { params: { page, pageSize: CERTIFICATION_PAGE_SIZE } },
  );
  return data;
}

export async function listDepartmentCertifications(
  departmentId: string,
  search: string,
  status: CertificationDisplay | null,
  page: number,
): Promise<PaginatedResponse<Certification>> {
  const { data } = await apiClient.get<PaginatedResponse<Certification>>(
    `${getDepartmentUrl(departmentId)}/certifications`,
    { params: { search, status: status ?? undefined, page, pageSize: CERTIFICATION_PAGE_SIZE } },
  );
  return data;
}

export async function createCertification(
  departmentId: string,
  userId: string,
  input: CertificationInput,
): Promise<void> {
  await apiClient.post(getUserCertificationsUrl(departmentId, userId), input);
}

export async function updateCertification(
  departmentId: string,
  certification: Certification,
  input: CertificationInput,
): Promise<void> {
  await apiClient.patch(getCertificationUrl(departmentId, certification), input);
}

export async function deleteCertification(departmentId: string, certification: Certification): Promise<void> {
  await apiClient.delete(getCertificationUrl(departmentId, certification));
}

/** `reason` is only for a rejection or a revocation. */
export async function changeCertification(
  departmentId: string,
  certification: Certification,
  action: CertificationAction | CertificationReasonAction,
  reason?: string,
): Promise<void> {
  await apiClient.post(`${getCertificationUrl(departmentId, certification)}/${action}`, reason ? { reason } : undefined);
}
