.DEFAULT_GOAL := help

BACKEND_DIR := backend
CLIENT_DIR  := client
COMPOSE     := docker compose -f $(BACKEND_DIR)/docker-compose.yml

.PHONY: help setup install env db-up db-down db-push db-migrate seed-admin dev dev-backend dev-client build stop clean

help: ## Show available commands
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

setup: install env db-up db-push seed-admin ## Install deps, configure env, start DB, push schema, create admin

install: ## Install backend and frontend dependencies
	npm --prefix $(BACKEND_DIR) install
	npm --prefix $(CLIENT_DIR) install

env: ## Create .env files from examples if missing
	@[ -f $(BACKEND_DIR)/.env ] || cp $(BACKEND_DIR)/.env.example $(BACKEND_DIR)/.env
	@[ -f $(CLIENT_DIR)/.env.local ] || cp $(CLIENT_DIR)/.env.example $(CLIENT_DIR)/.env.local
	@echo "Env files ready (backend/.env, client/.env.local)"

db-up: ## Start PostgreSQL container
	$(COMPOSE) up -d

db-down: ## Stop PostgreSQL container
	$(COMPOSE) down

db-push: ## Push Drizzle schema to database
	npm --prefix $(BACKEND_DIR) run db:push

db-migrate: ## Apply SQL migrations in backend/drizzle (in order)
	@for f in $(BACKEND_DIR)/drizzle/*.sql; do \
		echo "Applying $$f..."; \
		$(COMPOSE) exec -T postgres psql -v ON_ERROR_STOP=1 -U postgres -d job_board -f /dev/stdin < "$$f"; \
	done

seed-admin: ## Create/update admin user from backend/.env
	npm --prefix $(BACKEND_DIR) run seed:admin

dev: env ## Start PostgreSQL, API (:4001) and Next.js (:3000) together
	./scripts/dev.sh

dev-backend: env ## Start only the API server (:4001)
	npm --prefix $(BACKEND_DIR) run dev

dev-client: env ## Start only the Next.js frontend (:3000)
	npm --prefix $(CLIENT_DIR) run dev

build: ## Build both backend and frontend for production
	npm --prefix $(BACKEND_DIR) run build
	npm --prefix $(CLIENT_DIR) run build

stop: ## Stop any processes started by `make dev`
	@./scripts/dev.sh stop

clean: ## Remove build output and dependencies
	rm -rf $(BACKEND_DIR)/dist $(BACKEND_DIR)/node_modules $(CLIENT_DIR)/.next $(CLIENT_DIR)/node_modules .dev-pids
