# DevCard — Frontend Client (Part 1)

> **Track. Analyze. Showcase.**  
> Industrial Digital GitHub analytics workspace built with React, TypeScript, Tailwind CSS, TanStack Query, and Recharts.

---

## Design System — Industrial Digital

| Token      | Hex       | Role                             |
| ---------- | --------- | -------------------------------- |
| Paper      | `#EAE8E1` | Main background                  |
| Carbon     | `#20201E` | Primary text & dark surfaces     |
| Signal Red | `#E44835` | Main accent & contribution grid  |
| Concrete   | `#B8B5AC` | Hairline borders & secondary     |
| Chalk      | `#F8F7F2` | Cards & content surfaces         |
| Ash        | `#77736C` | Muted metadata & labels          |

Typography: **Space Grotesk** (headings), **Inter** (body), **JetBrains Mono** (metrics & labels).

---

## Architecture

Feature-based modular structure under `client/src/`:

```
src/
├── app/            # App.tsx, providers.tsx, router.tsx
├── components/
│   ├── ui/         # Reusable primitives (Button, Input, Modal, Tabs, Pagination, ...)
│   ├── shared/     # Domain-neutral composites (DataTable, StatCard, ContributionHeatmap, ...)
│   └── layout/     # PublicNavbar, PublicFooter, AuthLayout, AppShell
├── config/         # env.ts, constants.ts, navigation.ts
├── context/        # AuthProvider, PreferencesProvider, ToastProvider
├── data/           # Deterministic mock GitHub datasets (Part 1)
├── features/       # auth, dashboard, repositories, contributions, pull-requests, issues, achievements, profile, settings, notifications
├── hooks/          # Shared hooks (useDebounce, usePagination, useMediaQuery, useClipboard, useQueryParams)
├── services/       # apiClient.ts (Axios), apiEndpoints.ts, apiError.ts, queryKeys.ts, mockServer.ts
├── styles/         # Tailwind entry & design-system utilities
├── types/          # Shared domain & pagination types
└── utils/          # Formatting, date math, contribution stats, password strength
```

---

## Implemented Routes

- `/` — Public editorial landing page
- `/login` & `/signup` — React Hook Form + Zod validation + demo credentials helper
- `/app/dashboard` — Welcome bar, date-range selector, 6 stat cards, Signal Red heatmap, language donut, recent repos & activity
- `/app/repositories` & `/app/repositories/:name` — Search, visibility/language filters, sorting, table/card toggle, pagination, detail view
- `/app/contributions` — Total, daily average, streaks, most active day, heatmap, monthly bar chart, trend area chart, weekday distribution
- `/app/pull-requests` — Summary cards, status tabs, search, diff stats, pagination, GitHub links
- `/app/issues` — Summary cards, status tabs, label filter, search, pagination, GitHub links
- `/app/achievements` — Demo achievement gallery with progress bars and unlock states
- `/app/profile` — Identity header, top repositories, languages, and Shareable DevCard with PNG export (`html-to-image`)
- `/app/settings` — Profile preferences, GitHub connection UI, notifications, appearance, security/sessions, JSON export & account deletion

---

## Scripts

Run inside `client/`:

```bash
npm install
npm run dev        # Start Vite dev server
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint check
npm run format     # Prettier format
npm run test       # Run Vitest + React Testing Library suite
npm run build      # Production build (tsc -b && vite build)
```

> By default `VITE_DATA_SOURCE=mock` uses the typed mock service layer. Set `VITE_DATA_SOURCE=http` and `VITE_API_BASE_URL` in `.env` when connecting the Part 2 backend.
