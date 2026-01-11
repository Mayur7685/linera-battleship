.PHONY: all build build-backend build-frontend clean dev install

all: build

# Build everything
build: build-backend build-frontend

# Build backend (Rust smart contract)
build-backend:
	cd backend && cargo build --release --target wasm32-unknown-unknown

# Build frontend
build-frontend:
	cd frontend && pnpm build

# Install dependencies
install:
	cd frontend && pnpm install

# Run development server
dev:
	cd frontend && pnpm dev

# Clean build artifacts
clean:
	cd backend && cargo clean
	cd frontend && rm -rf dist node_modules

# Format code
fmt:
	cd backend && cargo fmt
	cd frontend && pnpm lint --fix

# Check code
check:
	cd backend && cargo check
	cd backend && cargo clippy
	cd frontend && pnpm lint
