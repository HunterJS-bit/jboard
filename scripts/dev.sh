#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PID_FILE="$ROOT/.dev-pids"

kill_tree() {
  local pid=$1
  # Each child is started in its own session (setsid), so killing the negative
  # PID terminates the whole process tree (npm -> tsx / next -> workers).
  if kill -0 "$pid" 2>/dev/null; then
    kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
  fi
}

if [[ "${1:-}" == "stop" ]]; then
  if [[ -f "$PID_FILE" ]]; then
    while read -r pid; do
      [[ -n "$pid" ]] && kill_tree "$pid"
    done < "$PID_FILE"
    rm -f "$PID_FILE"
    echo "Stopped dev processes."
  else
    echo "No running dev processes found."
  fi
  exit 0
fi

cd "$ROOT"

# Auto-install dependencies on first run
if [[ ! -d backend/node_modules ]]; then
  echo "[setup] Installing backend dependencies..."
  npm --prefix backend install
fi
if [[ ! -d client/node_modules ]]; then
  echo "[setup] Installing frontend dependencies..."
  npm --prefix client install
fi

# Start PostgreSQL if Docker is available; keep running even if it isn't
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  echo "[db] Starting PostgreSQL..."
  docker compose -f backend/docker-compose.yml up -d >/dev/null || echo "[db] Could not start Postgres; continuing anyway."
else
  echo "[db] Docker unavailable; using existing DATABASE_URL."
fi

# Push schema best-effort (safe to re-run, does not drop data)
if [[ -f backend/.env ]] && npm --prefix backend run db:push >/dev/null 2>&1; then
  echo "[db] Schema is up to date."
else
  echo "[db] Schema sync skipped (run 'make db:push' once DB is reachable)."
fi

start() {
  local label=$1
  local dir=$2
  local cmd=$3
  if command -v setsid >/dev/null 2>&1; then
    setsid bash -c "cd '$ROOT/$dir' && exec $cmd" &
  else
    (cd "$ROOT/$dir" && exec $cmd) &
  fi
  local pid=$!
  echo "$pid" >> "$PID_FILE"
  echo "[$label] started (pid $pid)"
}

rm -f "$PID_FILE"
start "api"     "backend" "npm run dev"
start "nextjs"  "client"  "npm run dev"

echo ""
echo "  API:      http://localhost:4001"
echo "  Frontend: http://localhost:3000"
echo "  Admin:    http://localhost:3000/admin/login"
echo "  Press Ctrl+C to stop both."
echo ""

cleanup() {
  echo ""
  echo "[dev] Stopping backend and frontend..."
  if [[ -f "$PID_FILE" ]]; then
    while read -r pid; do
      [[ -n "$pid" ]] && kill_tree "$pid"
    done < "$PID_FILE"
    rm -f "$PID_FILE"
  fi
}
trap cleanup EXIT INT TERM

wait
