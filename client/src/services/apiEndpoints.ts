/** Every backend path lives here — no URLs are hard-coded in features. */
export const API_ENDPOINTS = {
  auth: {
    login: '/v1/auth/login',
    signup: '/v1/auth/signup',
    logout: '/v1/auth/logout',
    me: '/v1/auth/me',
    forgotPassword: '/v1/auth/forgot-password',
    github: '/v1/auth/github',
  },
  users: {
    me: '/v1/users/me',
    byUsername: (username: string) => `/v1/users/${encodeURIComponent(username)}`,
  },
  dashboard: {
    overview: '/v1/dashboard/overview',
    activity: '/v1/dashboard/activity',
    languages: '/v1/dashboard/languages',
    contributions: '/v1/dashboard/contributions',
  },
  repositories: {
    list: '/v1/repositories',
    detail: (idOrName: string) => `/v1/repositories/${encodeURIComponent(idOrName)}`,
    analytics: (idOrName: string) => `/v1/repositories/${encodeURIComponent(idOrName)}/analytics`,
    sync: '/v1/repositories/sync',
  },
  contributions: {
    root: '/v1/contributions',
    summary: '/v1/contributions/summary',
  },
  pullRequests: {
    list: '/v1/pull-requests',
    summary: '/v1/pull-requests/summary',
  },
  issues: {
    list: '/v1/issues',
    summary: '/v1/issues/summary',
  },
  achievements: {
    list: '/v1/achievements',
    progress: '/v1/achievements/progress',
  },
  profile: {
    me: '/v1/profile/me',
    byUsername: (username: string) => `/v1/profile/${encodeURIComponent(username)}`,
  },
  preferences: '/v1/preferences',
  notifications: {
    list: '/v1/notifications',
    readAll: '/v1/notifications/read-all',
  },
} as const;
