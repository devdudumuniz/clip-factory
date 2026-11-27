.PHONY: install migrate dev-api dev-worker dev-scheduler test lint fmt fmt-check build clean

install:
	cargo fetch
	cd apps/web && pnpm install

migrate:
	cargo run -p clip-storage --bin clip-migrate

dev-api:
	cargo run -p clip-api

dev-worker:
	cargo run -p clip-worker

dev-scheduler:
	cargo run -p clip-scheduler

dev-web:
	cd apps/web && pnpm dev

test:
	cargo test --workspace
	cd apps/web && pnpm typecheck

lint:
	cargo clippy --workspace --all-targets -- -D warnings
	cd apps/web && pnpm typecheck

fmt:
	cargo fmt --all

fmt-check:
	cargo fmt --all -- --check

build:
	cargo build --workspace --bins --release
	cd apps/web && pnpm build

clean:
	cargo clean
	rm -rf apps/web/dist apps/web/node_modules
