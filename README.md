# DevCard

**Track. Analyze. Showcase.**

DevCard turns any public GitHub username into an interactive analytics profile and a downloadable developer card—with zero login, OAuth setup, or API key required.

---

## Features

- **Instant GitHub Username Lookup (`/`)**
  - Search any public GitHub username or launch sample profiles (`@torvalds`, `@gaearon`, `@sindresorhus`, `@yyx990803`) from the landing page or navbar.
  - Features an interactive 3D-tilting hero DevCard preview with a live activity wave.
- **Public Developer Profile (`/u/:username`)**
  - **Key Telemetry:** Public repositories, total stars, total forks, followers, following, and primary language.
  - **Activity Heatmap (`Grid` & `Pulse`):**
    - **Grid:** Classic 2D contribution calendar with Signal Red intensity levels and hover/keyboard tooltips.
    - **Pulse:** 52-week commit pulse skyline with weekly average baseline, 7-day weekday rhythm bars, current streak, longest streak, and peak day.
    - **6-Year History:** Switch between **Last 12M** and any of the **previous 5 years**.
  - **Shareable Developer Card:**
    - Switch between **Carbon** (dark) and **Chalk** (light) themes.
    - 4 card layouts: **Industrial**, **Player Card** (FIFA-style shield with computed `OVR` rating and `CMT`/`STR`/`REP`/`FRK`/`FLW`/`STK` stats), **Compact**, and **Editorial**.
    - One-click **Export PNG**, **SVG**, **Copy Profile URL**, and **Copy Summary** (Markdown).
  - **Language Distribution & Repository Insights:**
    - Interactive language donut chart with per-language breakdown bars.
    - Original vs. forked ratio, average stars per repo, original rate, and most starred repository.
    - Top 5 searchable/sortable repositories and top 5 recent public events.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, React Router v6, TanStack Query, Axios, Recharts, Framer Motion, Lucide React, `html-to-image` |
| **Backend** | Node.js, Express 4, TypeScript, Axios, Zod, Helmet, CORS, Express Rate Limit |
| **Testing & Quality** | Vitest, React Testing Library, Supertest, ESLint, Prettier |
| **Deployment** | Vercel (Static SPA + Serverless Express API via `/api/index.mjs`) |

---

## Project Structure

```text
DevCard/
├── api/
│   └── index.mjs                 # Vercel serverless handler exporting Express app
├── client/                       # React + Vite frontend
│   ├── src/
│   │   ├── app/                  # Router and providers
│   │   ├── components/           # Reusable UI primitives, layout, and shared charts
│   │   ├── config/               # Routes, palette constants, env, navigation
│   │   ├── data/                 # Mock data for tests and offline demo mode
│   │   ├── features/
│   │   │   ├── landing/          # LandingPage and Hero3DShowcase
│   │   │   └── profile/          # PublicProfilePage, ShareableDevCard, hooks, services
│   │   ├── hooks/                # Shared hooks (useClipboard, useToast, etc.)
│   │   ├── services/             # Query keys and typed API errors
│   │   ├── styles/               # Tailwind & Industrial Digital design tokens
│   │   ├── test/                 # Vitest + React Testing Library suites
│   │   └── utils/                # Formatting, download, language, and streak helpers
│   ├── .env.example
│   └── package.json
├── server/                       # Express API proxy & GitHub integration
│   ├── src/
│   │   ├── config/               # Zod-validated environment configuration
│   │   ├── middleware/           # Error handler, 404 handler, rate limiter, validator
│   │   ├── modules/github/       # GitHub REST + contributions HTML parser & routes
│   │   ├── shared/               # Typed AppError, 5-min in-memory cache, retry, response helpers
│   │   ├── test/                 # Vitest + Supertest API tests
│   │   ├── app.ts                # Express app factory (used by server.ts and Vercel)
│   │   └── server.ts             # Local Node HTTP server entrypoint
│   ├── .env.example
│   └── package.json
├── package.json                  # Root monorepo scripts (concurrently)
└── vercel.json                   # Vercel build, output, and /api + SPA rewrites
```

---

## How Data Fetching Works (No API Key Required)

1. The frontend calls `GET /api/v1/github/:username`.
2. The Express backend fetches:
   - Public user profile, up to 100 owned repositories, and recent public events from GitHub's public REST API (`https://api.github.com`).
   - The public contribution calendar from `https://github.com/users/:username/contributions` (and `?from=YYYY-01-01&to=YYYY-12-31` when viewing previous years).
3. Responses are cached in memory for **5 minutes** on the server and **5 minutes** in TanStack Query on the client to minimize GitHub API calls.
4. If the backend proxy is unreachable locally, the client automatically falls back to direct browser GitHub REST API requests (profile, repos, and events without the contribution calendar).

---

## Local Development

### Prerequisites

- **Node.js 20+** and **npm 10+**

### 1. Install all dependencies

```bash
npm run install:all
```

### 2. Configure environment variables (optional)

Both `client` and `server` work out of the box with defaults. To customize them, copy the examples:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`**

| Variable | Default | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `test`, or `production` |
| `PORT` | `4000` | Local Express server port |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |
| `GITHUB_TOKEN` | *(empty)* | Optional GitHub PAT to raise rate limit from 60 to 5,000 req/hr |

**`client/.env`**

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | *(empty, uses `/api` Vite proxy)* | Backend base URL (e.g. `/api`) |
| `VITE_DATA_SOURCE` | *(empty)* | Set to `mock` for offline demo data |

### 3. Run frontend and backend together

```bash
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend:** `http://localhost:4000` (Vite proxies `/api` to port `4000`)

---

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Service health and uptime check |
| `GET` | `/api/v1/github/:username` | Public user profile, repositories, recent events, and last 12 months of contributions |
| `GET` | `/api/v1/github/:username/contributions?year=YYYY` | Public contribution calendar for a specific year (`2008`–current year) |

All responses follow a consistent JSON envelope:

```json
{
  "success": true,
  "data": {},
  "message": "Request successful"
}
```

---

## Scripts & Testing

Run from the repository root:

```bash
npm run typecheck   # TypeScript checks for server and client
npm run lint        # ESLint checks for server and client
npm run test        # Run Vitest suites in both server and client
npm run build       # Build server (tsc) and client (vite build)
```

---

## Deployment (Vercel)

DevCard is preconfigured to deploy both the React frontend and Express backend as a single **Vercel** project via [vercel.json](file:///c:/Users/patha/OneDrive/Desktop/DevCard/vercel.json) and [api/index.mjs](file:///c:/Users/patha/OneDrive/Desktop/DevCard/api/index.mjs):

1. Push the repository to GitHub.
2. Import the repository in **Vercel** with the **Root Directory** set to `.` (repository root).
3. Leave the build and output settings on default—Vercel reads `vercel.json` automatically (`npm run install:all`, `npm run build`, output `client/dist`).
4. *(Optional)* Add `GITHUB_TOKEN` in **Project Settings → Environment Variables** to raise the GitHub API rate limit from 60 to 5,000 requests/hour.
