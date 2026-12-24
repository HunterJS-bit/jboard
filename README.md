# Job Board

Job board project inspired by the Jobtex home-4 layout, built with:
- **Frontend:** Next.js (App Router) in `client/`
- **Backend:** Node.js + Express + TypeScript in `backend/`
- **Database:** PostgreSQL + Drizzle ORM

## Project structure

```text
.
├── .github/workflows/      # Deploy pipelines (GHCR + Dokploy)
├── backend/                # API server (Express + Drizzle)
│   ├── drizzle/            # SQL migrations
│   ├── src/db/             # Drizzle schema + DB client
│   ├── src/routes/         # API routes (auth, jobs, companies, admin)
│   ├── src/middleware/     # Auth/error middleware
│   └── src/utils/          # Helpers
└── client/                 # Next.js frontend
    └── src/app/            # Pages (home, jobs, job detail, admin)
```

## Pages

- `/` — Homepage (hero search, featured jobs, categories, locations)
- `/jobs` — Jobs listing with filters (`q`, `location`, `roleCategory`, `contractType`, `seniority`, `timezoneRegion`, `tag`, etc.)
- `/jobs/[slug]` — Single job detail page
- `/admin/login` — Admin login
- `/admin/jobs/new` — Protected admin page for creating job postings
- `/admin/jobs` — Protected admin jobs list

## Database

Core tables (see `backend/drizzle/0000_init.sql` and `backend/src/db/schema.ts`):
- `companies`
- `jobs` (includes the requested fields: role category, contract type, seniority, timezone region, travel, salary/rate, AWS services, tech stack, status/tier, etc.)
- `admin_users` (for simple admin login)

## Local setup

### 1) Start Postgres

```bash
cd backend
docker compose up -d
```

### 2) Configure backend env

```bash
cd backend
cp .env.example .env
```

Update `.env` as needed (`DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).

### 3) Install & run backend

```bash
cd backend
npm install
npm run db:push      # or apply drizzle/0000_init.sql manually
npm run seed:admin   # creates/updates admin user from .env
npm run dev
```

API runs on `http://localhost:4001`.

### 4) Configure & run frontend

```bash
cd client
cp .env.example .env.local
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`.

## Admin login

- Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`
- Run `npm run seed:admin` in `backend/`
- Sign in at `/admin/login`

## GitHub pipelines

- `.github/workflows/deploy-server.yml` — builds backend image and deploys via Dokploy
- `.github/workflows/deploy-frontend.yml` — builds Next.js image and deploys via Dokploy

Configure repository secrets/vars (Dokploy URL/API key/app IDs, DB/JWT secrets, API base URL) in GitHub environments.
