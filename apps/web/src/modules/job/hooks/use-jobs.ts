"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { JOB_PAGE_SIZE } from "../job.constants";
import { jobKeys } from "../job.keys";
import type { JobInput } from "../job.schemas";
import { createJob, deleteJob, listJobs, updateJob } from "../services/jobs.service";

export function useJobs(departmentId: string, search: string, page: number) {
  const queryClient = useQueryClient();
  // The whole department: its users and certifications show these names too.
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: ["departments", departmentId] });

  const { data, isLoading, isError } = useQuery({
    queryKey: jobKeys.list(departmentId, search, page),
    queryFn: () => listJobs(departmentId, search, page),
    placeholderData: keepPreviousData,
    retry: false,
  });
  const addMutation = useMutation({ mutationFn: (input: JobInput) => createJob(departmentId, input), onSuccess });
  const editMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: JobInput }) => updateJob(departmentId, id, input),
    onSuccess,
  });
  const removeMutation = useMutation({ mutationFn: (id: string) => deleteJob(departmentId, id), onSuccess });

  return {
    jobs: data?.items ?? [],
    pageCount: Math.max(1, Math.ceil((data?.total ?? 0) / JOB_PAGE_SIZE)),
    isLoading,
    hasError: isError,
    add: addMutation.mutateAsync,
    edit: (id: string, input: JobInput) => editMutation.mutateAsync({ id, input }),
    remove: removeMutation.mutateAsync,
  };
}
