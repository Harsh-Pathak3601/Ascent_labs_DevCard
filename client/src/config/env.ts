const rawBaseUrl: unknown = import.meta.env.VITE_API_BASE_URL;
const rawSource: unknown = import.meta.env.VITE_DATA_SOURCE;

/** Centralised runtime configuration. */
export const env = {
  apiBaseUrl: typeof rawBaseUrl === 'string' && rawBaseUrl ? rawBaseUrl : '',
  useMocks: rawSource === 'mock' || (import.meta.env.MODE === 'test' && rawSource !== 'github'),
  appName: 'DevCard',
} as const;
