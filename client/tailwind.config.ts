import type { Config } from 'tailwindcss';

/**
 * DevCard — Industrial Digital design tokens.
 * Only these six colours exist in the system. Do not add others.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="carbon"]'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      paper: '#EAE8E1',
      carbon: '#20201E',
      signal: '#E44835',
      concrete: '#B8B5AC',
      chalk: '#F8F7F2',
      ash: '#77736C',
    },
    fontFamily: {
      display: ['"Plus Jakarta Sans"', 'Geist', 'system-ui', 'sans-serif'],
      sans: ['Geist', 'system-ui', 'sans-serif'],
      mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
    },
    borderRadius: {
      none: '0',
      sm: '2px',
      DEFAULT: '2px',
      full: '9999px',
    },
    extend: {
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      letterSpacing: {
        label: '0.14em',
      },
      backgroundImage: {
        grid: 'linear-gradient(to right, rgba(32,32,30,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(32,32,30,0.07) 1px, transparent 1px)',
        'grid-dark':
          'linear-gradient(to right, rgba(248,247,242,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(248,247,242,0.07) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-size': '32px 32px',
        'grid-sm': '16px 16px',
      },
      boxShadow: {
        hard: '4px 4px 0 0 #20201E',
        'hard-signal': '4px 4px 0 0 #E44835',
      },
      keyframes: {
        shimmer: {
          '0%': { opacity: '0.5' },
          '50%': { opacity: '1' },
          '100%': { opacity: '0.5' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
