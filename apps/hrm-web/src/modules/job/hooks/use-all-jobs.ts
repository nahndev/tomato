"use client";

import { useQuery } from "@tanstack/react-query";
import { jobKeys } from "../job.keys";
import { listAllJobs } from "../services/jobs.service";

/** Every job of the department, for a select. */
export function useAllJobs(departmentId: string) {
  const { data, isLoading, isError } = useQuery({
    queryKey: jobKeys.all(departmentId),
    queryFn: () => listAllJobs(departmentId),
    retry: false,
  });
  return { jobs: data ?? [], isLoading, hasError: isError };
}
