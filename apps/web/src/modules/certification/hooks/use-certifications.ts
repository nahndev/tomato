"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CERTIFICATION_PAGE_SIZE, type CertificationDisplay } from "../certification.constants";
import { certificationKeys } from "../certification.keys";
import type { Certification } from "../certification.types";
import { listDepartmentCertifications, listUserCertifications } from "../services/certifications.service";
import type { PaginatedResponse } from "@/shared/types/api.types";

const toList = (data: PaginatedResponse<Certification> | undefined) => ({
  certifications: data?.items ?? [],
  pageCount: Math.max(1, Math.ceil((data?.total ?? 0) / CERTIFICATION_PAGE_SIZE)),
});

export function useUserCertifications(departmentId: string, userId: string, page: number) {
  const { data, isLoading, isError } = useQuery({
    queryKey: certificationKeys.byUser(departmentId, userId, page),
    queryFn: () => listUserCertifications(departmentId, userId, page),
    placeholderData: keepPreviousData,
    retry: false,
  });
  return { ...toList(data), isLoading, hasError: isError };
}

export function useDepartmentCertifications(
  departmentId: string,
  search: string,
  status: CertificationDisplay | null,
  page: number,
) {
  const { data, isLoading, isError } = useQuery({
    queryKey: certificationKeys.byDepartment(departmentId, search, status, page),
    queryFn: () => listDepartmentCertifications(departmentId, search, status, page),
    placeholderData: keepPreviousData,
    retry: false,
  });
  return { ...toList(data), isLoading, hasError: isError };
}
