# Fills Code Portfolio (`fillscode.tech`)

Bilingual (EN/ID) creative developer portfolio & studio CMS built with **Laravel for Rust**, **Inertia.js**, **React 19**, **Tailwind CSS v4**, **GSAP**, **Motion**, and **Lenis**.

## Key Features
- **6-Scene Cinematic Entrance:** User-controlled pendulum card (`MotionPathPlugin`), `clip-path` reveal, 3D Filo companion, and `WELCOME` character stagger.
- **Motion Architecture:** Scroll parallax scoped to the Hero section; pinned section animations (`ScrollTrigger`) across desktop and mobile.
- **Responsive Android Navigation & Admin:** Slide-in Sidebar Drawer on mobile and protected `/admin` workspace with backend auth + RFC 6238 TOTP.
- **Hardened Deployment:** Multi-stage non-root Docker image, `npm ci`, fail-closed database credentials, localhost-bound app port (`127.0.0.1:8000`), and Caddy security headers.

## Local Development
```bash
npm ci
npm run types:check
npm run build
cargo check
```

## Production Deployment (Docker Compose)
1. Set required environment variables (`MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`, `ADMIN_PASSWORD`, `ADMIN_TOKEN`, `ADMIN_TOTP_SECRET`).
2. Start services:
   ```bash
   docker compose up -d
   ```
3. Run one-time seeding if starting from an empty database:
   ```bash
   docker compose exec app fillscode-laravel db:seed --force
   ```
