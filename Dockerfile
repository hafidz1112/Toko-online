# Stage 1: Build frontend assets (Inertia + React + Tailwind)
FROM node:24-slim AS frontend
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY resources/ ./resources/
COPY vite.config.ts tsconfig.json ./
RUN npm run build

# Stage 2: Compile Rust application in release mode
FROM rust:slim-bookworm AS backend
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends pkg-config libssl-dev \
    && rm -rf /var/lib/apt/lists/*

COPY Cargo.toml Cargo.lock build.rs ./
COPY src/ ./src/
COPY database/ ./database/
RUN cargo build --release

# Stage 3: Minimal production runtime image
FROM debian:bookworm-slim AS runtime
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates libssl3 \
    && rm -rf /var/lib/apt/lists/*

COPY --from=backend /app/target/release/LaraRust /app/LaraRust
COPY --from=frontend /app/public/build /app/public/build
COPY public/images /app/public/images
COPY public/favicon.ico /app/public/favicon.ico
COPY resources/views /app/resources/views

RUN mkdir -p /app/storage/app /app/storage/logs

EXPOSE 10000

CMD ["sh", "-c", "export SERVER_HOST=0.0.0.0 && export SERVER_PORT=\"${PORT:-10000}\" && case \"${DATABASE_URL:-}\" in postgresql://*) export DATABASE_URL=\"postgres://${DATABASE_URL#postgresql://}\" ;; esac && if [ \"${RUN_MIGRATE:-true}\" = \"true\" ]; then /app/LaraRust migrate --force; fi && if [ \"${RUN_SEED:-true}\" = \"true\" ]; then /app/LaraRust db:seed --force; fi && exec /app/LaraRust"]
