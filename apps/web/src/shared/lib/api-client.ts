import type { ApiError, ApiErrorResponse } from "@/shared/types/api.types";
import axios, { HttpStatusCode, isAxiosError } from "axios";

export const API_BASE_URL = "/rest/core";

export const apiClient = axios.create({ baseURL: API_BASE_URL });

// An expired or missing session sends the user to the login page.
apiClient.interceptors.response.use(undefined, (error: unknown) => {
  const isUnauthorized = isAxiosError(error) && error.response?.status === HttpStatusCode.Unauthorized;
  if (isUnauthorized && typeof window !== "undefined" && window.location.pathname !== "/login") {
    const next = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/login?next=${encodeURIComponent(next)}`);
  }
  return Promise.reject(error);
});

export function getApiError(error: unknown): ApiError | undefined {
  if (!isAxiosError<ApiErrorResponse>(error)) return undefined;
  return error.response?.data?.error;
}
