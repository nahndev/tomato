import { apiClient } from "@/shared/lib/api-client";
import { listAll, MAX_PAGE_SIZE } from "@/shared/lib/list-all";
import type { PaginatedResponse } from "@/shared/types/api.types";
import { CERTIFICATION_TYPE_PAGE_SIZE } from "../certification-type.constants";
import type { CertificationTypeInput } from "../certification-type.schemas";
import type { CertificationType } from "../certification-type.types";

const getCertificationTypesUrl = (departmentId: string) => `/departments/${encodeURIComponent(departmentId)}/certification-types`;

export async function listCertificationTypes(
  departmentId: string,
  search: string,
  page: number,
  pageSize = CERTIFICATION_TYPE_PAGE_SIZE,
): Promise<PaginatedResponse<CertificationType>> {
  const { data } = await apiClient.get<PaginatedResponse<CertificationType>>(getCertificationTypesUrl(departmentId), {
    params: { search, page, pageSize },
  });
  return data;
}

export const listAllCertificationTypes = (departmentId: string): Promise<CertificationType[]> =>
  listAll((page) => listCertificationTypes(departmentId, "", page, MAX_PAGE_SIZE));

export async function createCertificationType(departmentId: string, input: CertificationTypeInput): Promise<void> {
  await apiClient.post(getCertificationTypesUrl(departmentId), input);
}

export async function updateCertificationType(departmentId: string, id: string, input: CertificationTypeInput): Promise<void> {
  await apiClient.patch(`${getCertificationTypesUrl(departmentId)}/${id}`, input);
}

export async function deleteCertificationType(departmentId: string, id: string): Promise<void> {
  await apiClient.delete(`${getCertificationTypesUrl(departmentId)}/${id}`);
}
