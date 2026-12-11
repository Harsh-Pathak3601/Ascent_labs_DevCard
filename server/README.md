# DevCard — Backend Server (Part 2)

Modular Node.js + Express + TypeScript + MongoDB + GitHub REST & GraphQL API server for DevCard.

---

## Architecture

Modular monolith under `server/src/`:

```
src/
├── config/             # env.ts (Zod-validated), database.ts (Mongoose), github.ts
├── integrations/github/# Typed REST + GraphQL clients, rate-limit & error mapping
├── jobs/               # githubSync.job.ts (per-user lock, incremental sync, scheduler)
├── middleware/         # authenticate (HttpOnly signed cookie), authorizeOwner, validateRequest, rateLimiter, errorHandler
├── modules/
│   ├── auth/           # GitHub OAuth flow + email/password auth
│   ├── users/          # /users/me, /users/:username
│   ├── repositories/   # Paginated repo listing, detail, language analytics, manual sync
│   ├── contributions/  # GraphQL contribution calendar persistence & streak summaries
│   ├── pull-requests/  # PR listing & status summary
│   ├── issues/         # Issue listing, label filtering & summary
│   ├── achievements/   # Activity-based milestone calculations
│   ├── activities/     # Recent GitHub events
│   ├── dashboard/      # Aggregated overview, activity, languages, contributions
│   ├── profile/        # Authenticated & public DevCard profile payloads
│   └── preferences/    # Dashboard density, visibility, notifications, date-range
└── shared/             # Typed AppErrors, crypto (AES-256-GCM + HMAC-SHA256), pagination, response envelope
```

---

## API Contract (`/api/v1`)

All responses use a consistent envelope:

- **Success**: `{ "success": true, "data": ..., "message": "..." }`
- **Error**: `{ "success": false, "error": { "code": "...", "message": "..." } }`

### Endpoints

- **Auth**: `GET /api/v1/auth/github`, `GET /api/v1/auth/github/callback`, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`, `POST /api/v1/auth/login`, `POST /api/v1/auth/signup`
- **Users**: `GET /api/v1/users/me`, `PATCH /api/v1/users/me`, `GET /api/v1/users/:username`
- **Dashboard**: `GET /api/v1/dashboard/overview`, `GET /api/v1/dashboard/activity`, `GET /api/v1/dashboard/languages`, `GET /api/v1/dashboard/contributions`
- **Repositories**: `GET /api/v1/repositories`, `GET /api/v1/repositories/:id`, `GET /api/v1/repositories/:id/analytics`, `POST /api/v1/repositories/sync`
- **Contributions**: `GET /api/v1/contributions`, `GET /api/v1/contributions/summary`
- **Pull Requests**: `GET /api/v1/pull-requests`, `GET /api/v1/pull-requests/summary`
- **Issues**: `GET /api/v1/issues`, `GET /api/v1/issues/summary`
- **Achievements**: `GET /api/v1/achievements`, `GET /api/v1/achievements/progress`
- **Profile**: `GET /api/v1/profile/me`, `GET /api/v1/profile/:username`
- **Preferences**: `GET /api/v1/preferences`, `PATCH /api/v1/preferences`

---

## GitHub OAuth & Environment Setup

1. Create a GitHub OAuth App at **GitHub → Settings → Developer settings → OAuth Apps**.
2. Set **Authorization callback URL** to `http://localhost:4000/api/v1/auth/github/callback`.
3. Copy `server/.env.example` to `server/.env` and fill in:

| Variable               | Description                                              |
| ---------------------- | -------------------------------------------------------- |
| `NODE_ENV`             | `development`, `test`, or `production`                   |
| `PORT`                 | Server port (default `4000`)                             |
| `MONGODB_URI`          | MongoDB Atlas / local connection string                  |
| `GITHUB_CLIENT_ID`     | GitHub OAuth App client ID                               |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App client secret                           |
| `GITHUB_CALLBACK_URL`  | OAuth callback URL                                       |
| `SESSION_SECRET`       | Secret (≥ 16 chars) for signing HttpOnly session cookies |
| `CLIENT_URL`           | Allowed CORS origin for the frontend                     |
| `TOKEN_ENCRYPTION_KEY` | Secret (≥ 16 chars) for AES-256-GCM token encryption     |

---

## Scripts

```bash
cd server
npm install
npm run dev        # Start dev server with tsx watch
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint check
npm run test       # Run Vitest + Supertest + mongodb-memory-server suite
npm run build      # Compile TypeScript to dist/
```
