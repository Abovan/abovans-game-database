# Notes for Claude Code sessions

Abovan's Game Database: a self-hosted, home-network-only catalog of one
household's video games, with "How to play" instructions per game.

## Ground rules

- **Do not use the owner's real name** (or any household member's name) in
  code, docs, seed data, commits or PRs. Use "Abovan" / "the owner" / "Admin".
- **Public repo:** never commit secrets, `.env`, databases, images, backups,
  prints, uploads, certificates or any CSV. `.gitignore` covers these; keep it
  that way.
- **Ask the owner first, every time**, before running anything that reads GOG
  Galaxy, Steam, PSN or other personal files. Never touch files on the host
  outside this repo and the app's own data folders.
- The prototype is built in 7 steps, **one PR per step**. Stop after each and
  wait for the owner's go-ahead.
- The owner is learning Docker: README instructions must be step by step,
  plain, and Windows/PowerShell first.
- No analytics, tracking or external auth in this version.

## Runtime

- Windows 11 + Docker Desktop (WSL 2), capped at 4 GB / 4 CPUs via
  `.wslconfig`. Docker is fully stopped while the owner streams, so the app
  must start cleanly and catch up on missed scheduled jobs on boot.
- `compose.yaml`: `app` (Next.js standalone, port 3000, **not published**) and
  `caddy` (publishes **8443** only, `tls internal` with on-demand certs;
  Caddy asks `/api/tls-check` before issuing for a new host name).
- Volumes: `gamedb-data` → `/app/data` (SQLite, named volume, never a Windows
  bind mount), `caddy-data` (root CA, so devices trust it once). Bind mounts:
  `./images`, `./prints`, `${BACKUP_DIR:-./backups}` → `/app/backups`.
- App container runs as the `node` user. `/app/data`, `/app/images`,
  `/app/prints`, `/app/backups` are created and chowned in the image. On Linux
  hosts, bind-mounted folders created by Docker are root-owned; on Docker
  Desktop for Windows they are writable.
- Base image: `node:26-trixie-slim` (Debian, not Alpine: sharp and Playwright
  Chromium need glibc). Chromium is added to the runtime image only in step 7.

## Stack and conventions

- Next.js 16 App Router, React 19, TypeScript (5.9; strict), Tailwind CSS 4.
- **Design tokens** live in `app/globals.css` as CSS variables and are exposed
  as Tailwind utilities via `@theme inline` (`bg-canvas`, `bg-surface`,
  `text-ink`, `text-ink-muted`, `border-line`, `bg-accent`, `rounded-card`,
  `rounded-control`, `shadow-card`, `min-h-touch`). Components must use these
  semantic names, never raw colors, so themes (e.g. Wood, later) only swap
  values. Dark mode follows the OS unless `data-theme` is set on `<html>`.
- Touch targets ≥ 44 px (`min-h-touch`). "Reduce motion" is respected
  globally in `globals.css`.
- `@/` path alias points to the repo root.
- Planned libraries: Drizzle ORM + better-sqlite3 (WAL, FTS5), `@node-rs/argon2`
  for passwords/PINs, sharp for images, Playwright for PDFs and e2e tests.
- Layout: `app/` pages and server actions, `components/` UI, `lib/` db schema,
  IGDB client, print layout, auth, jobs; `drizzle/` migrations; `scripts/`
  seed and maintenance; `tests/unit` (Vitest), `tests/e2e` (Playwright, from
  step 3).

## Commands

```bash
npm ci
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck  # runs `next typegen` first
npm test
npm run build
docker compose up -d --build   # full stack at https://localhost:8443
```

CI (`.github/workflows/ci.yml`): lint, type check, unit tests, then a Docker
job that builds the stack and checks the page over HTTPS on 8443 and that
port 3000 is not published.

## Progress

- [x] Step 1: Skeleton
- [ ] Step 2: Data model
- [ ] Step 3: Admin and profiles
- [ ] Step 4: Platforms and Setups
- [ ] Step 5: Add game, detail, edit (IGDB)
- [ ] Step 6: Library
- [ ] Step 7: Binder print and export
