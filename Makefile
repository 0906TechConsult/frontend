.PHONY: help install dev build start lint typecheck check docker-dev docker-dev-down docker-prod docker-prod-down clean

help:
	@echo "0906 Technologies Frontend — Available Targets:"
	@echo "  make install          Install dependencies with pnpm"
	@echo "  make dev              Run local Next.js dev server"
	@echo "  make build            Build production bundle"
	@echo "  make start            Start production server"
	@echo "  make lint             Run ESLint"
	@echo "  make typecheck        Run TypeScript compiler check"
	@echo "  make check            Run typecheck + lint + build"
	@echo "  make docker-dev       Start dev container with HMR"
	@echo "  make docker-dev-down  Stop dev container"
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

docker-dev:
	docker compose -f docker-compose.yml up --build

docker-watch:
	docker compose -f docker-compose.yml up --build --watch

docker-dev-down:
	docker compose -f docker-compose.yml down

docker-prod:
	docker compose -f docker-compose.prod.yml up --build -d

docker-prod-down:
	docker compose -f docker-compose.prod.yml down

clean:
	rm -rf .next out build
