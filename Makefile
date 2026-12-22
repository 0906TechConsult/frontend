.PHONY: help install dev build start lint typecheck check \
	dev-up dev-down dev-logs dev-restart \
	docker-dev docker-watch docker-dev-down docker-prod docker-prod-down clean

help:
	@echo "0906 Technologies Frontend — Available Targets:"
	@echo "  make install          Install dependencies with pnpm"
	@echo "  make dev              Run local Next.js dev server"
	@echo "  make build            Build production bundle"
	@echo "  make start            Start production server"
	@echo "  make lint             Run ESLint"
	@echo "  make typecheck        Run TypeScript compiler check"
	@echo "  make check            Run typecheck + lint + build"
	@echo "  make dev-up           Build & start Docker dev container in background (with polling HMR)"
	@echo "  make dev-down         Stop Docker dev container"
	@echo "  make dev-logs         Tail Docker dev container logs"
	@echo "  make dev-restart      Recreate Docker dev container"
	@echo "  make docker-dev       Start Docker dev container in foreground"
	@echo "  make docker-watch     Start Docker dev container with Compose watch sync"
	@echo "  make docker-dev-down  Stop Docker dev container"
	@echo "  make docker-prod      Build and start production container"
	@echo "  make docker-prod-down Stop production container"
	@echo "  make clean            Remove .next and build artifacts"

install:
	pnpm install --frozen-lockfile

dev:
	pnpm dev

build:
	pnpm build

start:
	pnpm start

lint:
	pnpm lint

typecheck:
	pnpm typecheck

check: typecheck lint build

dev-up:
	docker compose -f docker-compose.yml up -d --build --force-recreate --remove-orphans

dev-down:
	docker compose -f docker-compose.yml down

dev-logs:
	docker compose -f docker-compose.yml logs -f

dev-restart:
	docker compose -f docker-compose.yml up -d --force-recreate --remove-orphans

docker-dev:
	docker compose -f docker-compose.yml up --build --force-recreate --remove-orphans

docker-watch:
	docker compose -f docker-compose.yml up --build --force-recreate --remove-orphans --watch

docker-dev-down:
	docker compose -f docker-compose.yml down

docker-prod:
	docker compose -f docker-compose.prod.yml up --build -d

docker-prod-down:
	docker compose -f docker-compose.prod.yml down

clean:
	rm -rf .next out build
