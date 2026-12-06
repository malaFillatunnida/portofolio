FROM rust:bookworm AS rust-builder
WORKDIR /app
RUN rustup update stable && rustup default stable
RUN apt-get update && apt-get install -y curl nodejs npm && rm -rf /var/lib/apt/lists/*
COPY . .
RUN npm install && npm run build
RUN cargo build --release

FROM debian:bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y ca-certificates curl && rm -rf /var/lib/apt/lists/*
COPY --from=rust-builder /app/target/release/fillscode-laravel /usr/local/bin/fillscode-laravel
COPY --from=rust-builder /app/public /app/public
COPY --from=rust-builder /app/resources/views /app/resources/views
EXPOSE 8000
CMD ["fillscode-laravel"]
