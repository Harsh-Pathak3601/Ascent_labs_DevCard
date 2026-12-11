import axios from 'axios';

export type ApiErrorCode =
  | 'NETWORK'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'RATE_LIMITED'
  | 'SERVER'
  | 'UNKNOWN';

/** Normalised error shape used everywhere in the UI. */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number | null;

  constructor(message: string, code: ApiErrorCode = 'UNKNOWN', status: number | null = null) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

const STATUS_CODES: Record<number, ApiErrorCode> = {
  400: 'VALIDATION',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  422: 'VALIDATION',
  429: 'RATE_LIMITED',
};

function readServerMessage(data: unknown): string | null {
  if (typeof data === 'object' && data !== null && 'message' in data) {
    const { message } = data;
    if (typeof message === 'string') return message;
  }
  return null;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return new ApiError('Unable to reach the server. Check your connection.', 'NETWORK');
    }
    const { status, data } = error.response;
    const code = STATUS_CODES[status] ?? (status >= 500 ? 'SERVER' : 'UNKNOWN');
    return new ApiError(readServerMessage(data) ?? error.message, code, status);
  }
  if (error instanceof Error) return new ApiError(error.message);
  return new ApiError('Something went wrong.');
}

export function getErrorMessage(error: unknown): string {
  return toApiError(error).message;
}
