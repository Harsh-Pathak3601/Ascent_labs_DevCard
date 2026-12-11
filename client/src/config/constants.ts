export const ROUTES = {
  home: '/',
  publicProfile: (username: string) => `/u/${encodeURIComponent(username)}`,
} as const;

/** Chart series derived strictly from the Industrial Digital palette (+ tints). */
export const CHART_COLORS = {
  signal: '#E44835',
  signalTint: '#ED978A',
  carbon: '#20201E',
  carbonTint: '#4B4B48',
  ash: '#77736C',
  concrete: '#B8B5AC',
  chalk: '#F8F7F2',
  paper: '#EAE8E1',
} as const;

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: CHART_COLORS.signal,
  Python: CHART_COLORS.carbon,
  Rust: CHART_COLORS.ash,
  Go: CHART_COLORS.concrete,
  JavaScript: CHART_COLORS.signalTint,
  Shell: CHART_COLORS.carbonTint,
};

export function languageColor(language: string): string {
  return LANGUAGE_COLORS[language] ?? CHART_COLORS.concrete;
}

/** Heatmap intensity — Signal Red at increasing strength. */
export const HEATMAP_LEVEL_CLASSES = [
  'fill-concrete/30',
  'fill-signal/30',
  'fill-signal/55',
  'fill-signal/80',
  'fill-signal',
] as const;

export const GITHUB_URL = 'https://github.com';
export const GITHUB_API_URL = 'https://api.github.com';
