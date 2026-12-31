import type { ErrorCode } from "@/shared/constants/error-code.constants";

export interface ApiError {
  code: ErrorCode;
  details?: unknown;
}

export interface ApiErrorResponse {
  error: ApiError;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
