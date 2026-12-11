/** Centralised TanStack Query keys. */
export const queryKeys = {
  publicProfile: (username: string) => ['profile', 'public', username.toLowerCase()] as const,
  publicContributions: (username: string, year: number | 'recent') =>
    ['profile', 'public', username.toLowerCase(), 'contributions', year] as const,
} as const;
