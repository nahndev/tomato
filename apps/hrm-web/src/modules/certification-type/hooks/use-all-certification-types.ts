"use client";

import { useQuery } from "@tanstack/react-query";
import { certificationTypeKeys } from "../certification-type.keys";
import { listAllCertificationTypes } from "../services/certification-types.service";

/** Every certification type of the department, for a select. */
export function useAllCertificationTypes(departmentId: string) {
  const { data, isLoading, isError } = useQuery({
    queryKey: certificationTypeKeys.all(departmentId),
    queryFn: () => listAllCertificationTypes(departmentId),
    retry: false,
  });
  return { certificationTypes: data ?? [], isLoading, hasError: isError };
}
