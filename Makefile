.PHONY: install dev build lint test db-up db-down db-migrate db-studio clean

# ── Setup ────────────────────────────────────────────────────────────────────

install:
	pnpm install

# ── Development ──────────────────────────────────────────────────────────────

dev: db-up
	pnpm --filter backend dev

build:
	pnpm build

lint:
	pnpm lint

lint-fix:
	pnpm lint:fix

test:
	pnpm test

# ── Database ─────────────────────────────────────────────────────────────────

db-up:
	docker compose -f infra/docker-compose.yml up -d

db-down:
	docker compose -f infra/docker-compose.yml down

db-migrate:
	pnpm --filter backend db:generate
	pnpm --filter backend db:migrate

db-studio:
	pnpm --filter backend db:studio

# ── Testing ──────────────────────────────────────────────────────────────────

test-golden:
	@echo "Testing with golden dataset..."
	@for f in golden/files/*.docx; do \
		echo "\n📄 Testing: $$f"; \
		curl -s -F "file=@$$f" http://localhost:3001/api/sessions; \
		echo ""; \
	done

# ── Cleanup ──────────────────────────────────────────────────────────────────

clean:
	rm -rf node_modules dist .turbo
	pnpm --filter backend exec rm -rf dist node_modules
