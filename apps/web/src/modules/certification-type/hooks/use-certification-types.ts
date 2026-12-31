"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CERTIFICATION_TYPE_PAGE_SIZE } from "../certification-type.constants";
import { certificationTypeKeys } from "../certification-type.keys";
import type { CertificationTypeInput } from "../certification-type.schemas";
import { createCertificationType, deleteCertificationType, listCertificationTypes, updateCertificationType } from "../services/certification-types.service";

export function useCertificationTypes(departmentId: string, search: string, page: number) {
  const queryClient = useQueryClient();
  // The whole department: its users and certifications show these names too.
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: ["departments", departmentId] });

  const { data, isLoading, isError } = useQuery({
    queryKey: certificationTypeKeys.list(departmentId, search, page),
    queryFn: () => listCertificationTypes(departmentId, search, page),
    placeholderData: keepPreviousData,
    retry: false,
  });
  const addMutation = useMutation({ mutationFn: (input: CertificationTypeInput) => createCertificationType(departmentId, input), onSuccess });
  const editMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: CertificationTypeInput }) => updateCertificationType(departmentId, id, input),
    onSuccess,
  });
  const removeMutation = useMutation({ mutationFn: (id: string) => deleteCertificationType(departmentId, id), onSuccess });

  return {
    certificationTypes: data?.items ?? [],
    pageCount: Math.max(1, Math.ceil((data?.total ?? 0) / CERTIFICATION_TYPE_PAGE_SIZE)),
    isLoading,
    hasError: isError,
    add: addMutation.mutateAsync,
    edit: (id: string, input: CertificationTypeInput) => editMutation.mutateAsync({ id, input }),
    remove: removeMutation.mutateAsync,
  };
}
