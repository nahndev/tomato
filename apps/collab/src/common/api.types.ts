import type { ErrorCode } from './error-code.constants';

export interface ApiError {
  code: ErrorCode;
  details?: unknown;
}

export interface ApiErrorResponse {
  error: ApiError;
}
