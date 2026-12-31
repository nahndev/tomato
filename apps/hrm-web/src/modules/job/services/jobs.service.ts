import { apiClient } from "@/shared/lib/api-client";
import { listAll, MAX_PAGE_SIZE } from "@/shared/lib/list-all";
import type { PaginatedResponse } from "@/shared/types/api.types";
import { JOB_PAGE_SIZE } from "../job.constants";
import type { JobInput } from "../job.schemas";
import type { Job } from "../job.types";

const getJobsUrl = (departmentId: string) => `/departments/${encodeURIComponent(departmentId)}/jobs`;

export async function listJobs(
  departmentId: string,
  search: string,
  page: number,
  pageSize = JOB_PAGE_SIZE,
): Promise<PaginatedResponse<Job>> {
  const { data } = await apiClient.get<PaginatedResponse<Job>>(getJobsUrl(departmentId), {
    params: { search, page, pageSize },
  });
  return data;
}

export const listAllJobs = (departmentId: string): Promise<Job[]> =>
  listAll((page) => listJobs(departmentId, "", page, MAX_PAGE_SIZE));

export async function createJob(departmentId: string, input: JobInput): Promise<void> {
  await apiClient.post(getJobsUrl(departmentId), input);
}

export async function updateJob(departmentId: string, id: string, input: JobInput): Promise<void> {
  await apiClient.patch(`${getJobsUrl(departmentId)}/${id}`, input);
}

export async function deleteJob(departmentId: string, id: string): Promise<void> {
  await apiClient.delete(`${getJobsUrl(departmentId)}/${id}`);
}
