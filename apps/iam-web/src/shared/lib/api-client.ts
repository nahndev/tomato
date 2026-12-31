import type { ApiErrorResponse } from "@/shared/types/api.types";
import type { ErrorCode } from "@tomato/constants";
import axios, { isAxiosError } from "axios";

export const apiClient = axios.create({ baseURL: "/rest" });

export function getApiErrorCode(error: unknown): ErrorCode | undefined {
  return isAxiosError<ApiErrorResponse>(error) ? error.response?.data?.error?.code : undefined;
}
