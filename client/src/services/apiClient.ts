import axios from 'axios';
import { env } from '@/config/env';
import { toApiError } from './apiError';

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

/** Single Axios instance used by every HTTP service (cookie-based auth). */
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error);
    if (apiError.code === 'UNAUTHORIZED') {
      window.dispatchEvent(new CustomEvent('devcard:unauthorized'));
    }
    return Promise.reject(apiError);
  },
);

function unwrap<T>(payload: ApiEnvelope<T> | T): T {
  if (typeof payload === 'object' && payload !== null && 'success' in payload && 'data' in payload) {
    return (payload as ApiEnvelope<T>).data;
  }
  return payload as T;
}

/** Typed helpers that unwrap the standardized `{ success, data, message }` envelope. */
export const http = {
  get: async <T>(url: string, params?: object): Promise<T> =>
    unwrap((await apiClient.get<ApiEnvelope<T>>(url, { params })).data),
  post: async <T>(url: string, body?: unknown): Promise<T> =>
    unwrap((await apiClient.post<ApiEnvelope<T>>(url, body)).data),
  patch: async <T>(url: string, body?: unknown): Promise<T> =>
    unwrap((await apiClient.patch<ApiEnvelope<T>>(url, body)).data),
  delete: async <T>(url: string): Promise<T> => unwrap((await apiClient.delete<ApiEnvelope<T>>(url)).data),
};
