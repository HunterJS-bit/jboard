# Job Board

Job board project built with:
- **Frontend:** Next.js (App Router) in `client/`
- **Backend:** Node.js + Express + TypeScript in `backend/`
- **Database:** PostgreSQL + Drizzle ORM


## Local development (recommended)

From the project root:

```bash
make setup   # one-time: install deps, create .env files, start Postgres, push schema, seed admin
make dev     # starts Postgres + API (:4001) + Next.js (:3000) together
```

`make dev` auto-installs missing dependencies, creates `.env` files from examples, starts Postgres if Docker is available, syncs the schema, and runs both servers with a single Ctrl+C stopping both cleanly.
Edit `backend/.env` to set your `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` before first login (then run `make seed-admin` if you change them).

Run `make help` for all commands:

| Command | Description |
| --- | --- |
| `make dev` | Start DB, backend and frontend together |
| `make dev-backend` / `make dev-client` | Start only one app |
| `make stop` | Stop processes started by `make dev` |
| `make setup` | One-time full setup |
| `make install` | Install both apps' dependencies |
| `make db-up` / `make db-down` | Start/stop Postgres container |
| `make db-push` / `make db-migrate` | Sync schema / apply SQL migration |
| `make seed-admin` | Create/update admin user |
| `make build` | Build backend + frontend |
| `make clean` | Remove dependencies and build output |

### Manual setup (alternative)

```bash
cd backend
cp .env.example .env
docker compose up -d
npm install
npm run db:push
npm run seed:admin
npm run dev

# in another terminal
cd client
cp .env.example .env.local
npm install
npm run dev
```

## Pages

**Public**
- `/` — Homepage (hero search, featured jobs, categories, locations)
- `/jobs` — Jobs listing with filters (`q`, `location`, `roleCategory`, `contractType`, `seniority`, `timezoneRegion`, `tag`, etc.)
- `/jobs/[slug]` — Job detail with sanitized Markdown description, apply form/modal, similar jobs, and company/category links
- `/companies/[slug]` — Company profile and open positions
- `/categories/[slug]` — Category landing page with open positions
- `/post-job` — Public employer job submission (creates a `pending` listing for admin moderation)
- `/about` — About Us
- `/terms` — Terms & Conditions
- `/blog` and `/blog/[slug]` — Blog listing and post detail
- Custom `404` (`client/src/app/not-found.tsx`)

**Admin**
- `/admin/login` — Admin login
- `/admin/jobs` — All jobs with approve/unpublish/delete actions (including pending employer submissions)
- `/admin/jobs/new` — Create a job posting
- `/admin/applications` — Review applicants and update application status
- `/admin/blog` and `/admin/blog/new` — Manage blog posts

## Admin login

- Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`
- Run `make seed-admin`
- Sign in at `http://localhost:3000/admin/login`

## Database

Schema source of truth: `backend/src/db/schema.ts` (SQL migrations in `backend/drizzle/`).
Tables:
- `companies` — employer profiles (name, slug, website, contact email, logo, verification)
- `jobs` — job listings with niche categorization, compensation, AWS services, tech stack, status, tier, and rich `description_md`
- `applications` — candidate applications (`job_id`, `name`, `email`, `resume_url`, `cover_note`, `status`, `created_at`)
- `blog_posts` — blog content with Markdown body, category, cover image, and publish status
- `admin_users` — admin login accounts

Run `make db-push` after pulling schema changes.

## API overview

- `GET /api/jobs`, `GET /api/jobs/:slug`, `GET /api/jobs/meta/categories`, `POST /api/jobs/submit` (public moderation submission)
- `GET /api/companies`, `GET /api/companies/:slug`, `GET /api/companies/:slug/jobs`
- `POST /api/applications` (public apply form), `PATCH /api/applications/:id/status` (admin)
- `GET /api/blog`, `GET /api/blog/:slug`, `POST/PUT/DELETE /api/blog` (admin)
- `GET /api/admin/jobs`, `PATCH /api/jobs/:id/status` (admin), `GET /api/admin/applications`, `GET /api/admin/blog`, `GET /api/admin/stats`
- `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/health`

## Quality checks / CI

```bash
npm --prefix backend run typecheck && npm --prefix backend test
npm --prefix client run lint -- --max-warnings=0
npm --prefix client run typecheck && npm --prefix client test
make build
```

- `.github/workflows/ci.yml` — PR/push quality gates: lint, typecheck, build, and tests for both backend and client
- `.github/workflows/deploy-server.yml` — builds backend image and deploys via Dokploy
- `.github/workflows/deploy-frontend.yml` — builds Next.js image and deploys via Dokploy

Configure repository secrets/vars (Dokploy URL/API key/app IDs, DB/JWT secrets, API base URL) in GitHub environments.
