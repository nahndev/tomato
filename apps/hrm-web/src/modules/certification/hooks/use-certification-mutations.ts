"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CertificationAction, CertificationReasonAction } from "../certification.constants";
import { certificationKeys } from "../certification.keys";
import type { CertificationInput } from "../certification.schemas";
import type { Certification } from "../certification.types";
import {
  changeCertification,
  createCertification,
  deleteCertification,
  updateCertification,
} from "../services/certifications.service";

export function useCertificationMutations(departmentId: string) {
  const queryClient = useQueryClient();
  // Also after an error: the certification may have been changed by someone else.
  const onSettled = () => queryClient.invalidateQueries({ queryKey: certificationKeys.all(departmentId) });

  const addMutation = useMutation({
    mutationFn: ({ userId, input }: { userId: string; input: CertificationInput }) =>
      createCertification(departmentId, userId, input),
    onSettled,
  });
  const editMutation = useMutation({
    mutationFn: ({ certification, input }: { certification: Certification; input: CertificationInput }) =>
      updateCertification(departmentId, certification, input),
    onSettled,
  });
  const removeMutation = useMutation({
    mutationFn: (certification: Certification) => deleteCertification(departmentId, certification),
    onSettled,
  });
  const changeMutation = useMutation({
    mutationFn: ({
      certification,
      action,
      reason,
    }: {
      certification: Certification;
      action: CertificationAction | CertificationReasonAction;
      reason?: string;
    }) => changeCertification(departmentId, certification, action, reason),
    onSettled,
  });

  return {
    add: addMutation.mutateAsync,
    edit: editMutation.mutateAsync,
    remove: removeMutation.mutateAsync,
    change: changeMutation.mutateAsync,
    isPending: removeMutation.isPending || changeMutation.isPending,
  };
}
