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

## Admin login

- Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`
- Run `make seed-admin`
- Sign in at `http://localhost:3000/admin/login`

## GitHub pipelines

- `.github/workflows/deploy-server.yml` — builds backend image and deploys via Dokploy
- `.github/workflows/deploy-frontend.yml` — builds Next.js image and deploys via Dokploy

Configure repository secrets/vars (Dokploy URL/API key/app IDs, DB/JWT secrets, API base URL) in GitHub environments.
