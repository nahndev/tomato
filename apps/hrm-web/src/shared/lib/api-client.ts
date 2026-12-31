import type { ErrorCode } from "@/shared/constants/error-code.constants";
import type { ApiErrorResponse } from "@/shared/types/api.types";
import axios, { HttpStatusCode, isAxiosError } from "axios";
import { getLoginUrl } from "./login-url";

export const apiClient = axios.create({ baseURL: "/rest" });

apiClient.interceptors.response.use(undefined, (error: unknown) => {
  if (isAxiosError(error) && error.response?.status === HttpStatusCode.Unauthorized) {
    window.location.assign(getLoginUrl({ next: `${window.location.pathname}${window.location.search}` }));
  }
  return Promise.reject(error);
});

export function getApiErrorCode(error: unknown): ErrorCode | undefined {
  return isAxiosError<ApiErrorResponse>(error) ? error.response?.data?.error?.code : undefined;
}
