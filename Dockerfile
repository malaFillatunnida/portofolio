FROM node:24-bookworm-slim AS frontend-builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY resources ./resources
COPY public ./public
COPY vite.config.ts tsconfig.json ./
RUN npm run build

FROM rust:bookworm AS rust-builder
WORKDIR /app
RUN rustup update stable && rustup default stable
COPY Cargo.toml Cargo.lock build.rs ./
COPY src ./src
COPY database ./database
COPY .cargo ./.cargo
RUN cargo build --release

FROM debian:bookworm-slim
WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system --gid 1001 appgroup \
    && useradd --system --uid 1001 --gid appgroup --home /app appuser \
    && mkdir -p /app/storage \
    && touch /app/storage/database.sqlite

COPY --from=rust-builder /app/target/release/fillscode-laravel /usr/local/bin/fillscode-laravel
COPY --from=frontend-builder /app/public /app/public
COPY resources/views /app/resources/views
RUN chown -R appuser:appgroup /app

USER appuser

ENV SERVER_HOST=0.0.0.0
ENV SERVER_PORT=8000
ENV DB_CONNECTION=sqlite
ENV DATABASE_URL=sqlite:///app/storage/database.sqlite
EXPOSE 8000
CMD ["sh", "-c", "set -e; fillscode-laravel migrate --force; if [ \"${RUN_SEED:-false}\" = \"true\" ]; then fillscode-laravel db:seed --force; fi; exec fillscode-laravel"]
