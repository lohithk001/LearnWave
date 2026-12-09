# Development, Testing, CI/CD & Deployment

This document covers environment configuration, scripts, automated Vitest suites, GitHub Actions CI, and production deployment considerations.

---

## 1. Environment Variables (`.env.example`)

Copy `.env.example` to `.env` before running locally:

| Variable | Required | Consumer | Description | Example |
|---|---|---|---|---|
| `DATABASE_URL` | **Yes** | Prisma / Backend / Scripts | PostgreSQL connection URI | `postgresql://user:password@localhost:5432/learnwave?schema=public` |
| `JWT_SECRET` | **Yes** | `backend/lib/auth.ts`, `src/proxy.ts` | Signing & verification secret for HS256 JWTs (`>= 32` chars) | `replace-with-a-secure-random-secret` |
| `GEMINI_API_KEY` | **Yes** (AI) | `backend/lib/ai-config.ts` | Google Generative AI API key (`503` returned if missing) | `replace-with-your-gemini-api-key` |
| `GEMINI_MODEL` | Optional | `backend/scripts/debug/test-gemini.ts` | Model string used by Gemini debug utility | `gemini-2.0-flash` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | **Yes** (Clerk) | Client & Middleware | Clerk frontend publishable key | `pk_test_replace_with_your_publishable_key` |
| `CLERK_SECRET_KEY` | **Yes** (Clerk) | Server & Middleware | Clerk backend secret key | `sk_test_replace_with_your_secret_key` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Optional | Clerk SDK | Sign-in route path | `/auth/login` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Optional | Clerk SDK | Sign-up route path | `/auth/register` |
| `NODE_ENV` | Optional | Next.js / `db.ts` / Cookies | `development` or `production` | `development` |

---

## 2. NPM Scripts (`package.json`)

| Script | Exact Command | Description |
|---|---|---|
| `dev` | `nodemon --exec "npx --node-options='--max-old-space-size=4096' tsx backend/server.ts" --watch backend/server.ts` | Runs custom HTTP + Next.js + Socket.IO dev server on port `3000`. |
| `dev:log` | Same as `dev`, piped via `tee dev.log` | Streams dev server output to `dev.log`. |
| `build` | `next build` | Builds optimized Next.js production bundle (requires HTTPS to `fonts.googleapis.com`). |
| `start` | `tsx backend/server.ts` | Starts production server (`HTTP` + `/api/socketio`). |
| `typecheck` | `next typegen && tsc --noEmit` | Generates `next-env.d.ts` + `.next/types` and runs full TypeScript compile check. |
| `lint` | `eslint src frontend backend` | Runs ESLint across all active TypeScript/React directories. |
| `test` | `vitest run` | Executes all tests in `tests/`. |
| `test:metrics` | `vitest run tests/metrics` | Runs SLA benchmark tests. |
| `test:coverage` | `vitest run --coverage` | Runs Vitest with `@vitest/coverage-v8` report. |
| `postinstall` | `prisma generate` | Auto-generates Prisma Client on `npm install` / `npm ci`. |
| `process-pdfs` | `tsx backend/scripts/process-pdfs.ts` | Batch-chunks unprocessed PDFs into `document_chunks`. |
| `db:push` | `prisma db push` | Pushes `backend/prisma/schema.prisma` to PostgreSQL. |
| `db:generate` | `prisma generate` | Regenerates `@prisma/client`. |
| `db:migrate` | `prisma migrate dev` | Creates/runs development migrations. |
| `db:reset` | `prisma migrate reset` | Drops, re-migrates, and resets the database. |

---

## 3. Automated Testing (`tests/` & `vitest.config.ts`)

`vitest.config.ts` sets a deterministic test `JWT_SECRET` and maps `@/frontend`, `@/backend`, and `@` aliases:

| Suite | Tests | Scope |
|---|---|---|
| `tests/api/smoke.test.ts` | `7` | Mocks `next/headers`, `@/backend/lib/db`, `@/backend/lib/xp-engine`, `@/backend/lib/streak-engine`, and `verifyPassword` to verify `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/student/quiz/submit`, `POST /api/student/community/post`, and IDOR/ownership checks on `POST /api/sessions/cancel` (`401`, `403`, `200`). |
| `tests/lib/auth.test.ts` | `4` | Real `bcryptjs` (cost 12) password hashing/verification and `jose` JWT roundtrip + invalid-token rejection. |
| `tests/metrics/performance.test.ts` | `3` | Latency SLAs: `100` JWT sign/verify ops (`< 10ms` avg), `10,000` XP/level formula checks (`< 150us` avg), and bcrypt hashing duration (`> 30ms` & `< 2000ms`). |

> **CPU Contention Note:** Because `tests/lib/auth.test.ts` and `tests/metrics/performance.test.ts` execute cryptographic loops and strict microsecond/millisecond assertions, run `npx vitest run --no-file-parallelism` on shared CI runners or during concurrent builds.

---

## 4. CI Pipeline (`.github/workflows/ci.yml`)

Triggered on `push` / `pull_request` to `main` and `master`, plus manual `workflow_dispatch`, with per-ref concurrency cancellation:
1. **`actions/checkout@v6`** & **`actions/setup-node@v6`** (`node-version: 22`, npm cache)
2. **`npm ci`** (reads `.npmrc` with `legacy-peer-deps=true` and runs `postinstall` -> `prisma generate`)
3. **`npx prisma generate --schema=backend/prisma/schema.prisma`**
4. **`npx next typegen`** (creates gitignored `next-env.d.ts` + `.next/types` before TypeScript runs)
5. **`npx tsc --noEmit`**
6. **`npm run lint`**
7. **`npx vitest run --no-file-parallelism`**
8. **`npm run build`** (`NEXT_TELEMETRY_DISABLED=1`, empty placeholder Clerk vars for static build)

---

## 5. Deployment Notes

### Custom Node Server (Full Feature Support)
- Suitable for Railway, Render, VM/VPS, or container deployments where persistent volumes and WebSockets are supported:
  ```bash
  npm ci
  npx prisma migrate deploy --schema=backend/prisma/schema.prisma
  npm run build
  npm run start
  ```
- Keeps `backend/server.ts` running with `/api/socketio` and local disk paths (`uploads/resources/` and `public/uploads/avatars/`).

### Serverless / Vercel
- Vercel installs packages via `npm install` (`postinstall` runs `prisma generate`) and builds via `npm run build` (`@vercel/analytics` enabled in `src/app/layout.tsx`).
- **Operational Limitations on Serverless:**
  - `next.config.ts` sets `typescript: { ignoreBuildErrors: true }`, so rely on CI `npm run typecheck` to catch type regressions.
  - Student avatar uploads fall back cleanly to Base64 data URLs in PostgreSQL when `public/uploads/avatars/` is read-only.
  - Study resource PDF uploads (`/api/admin/resources`, `/api/mentor/resources`) write to local `uploads/resources/` — ephemeral on serverless hosts unless external object storage is added.
  - `backend/server.ts` (`/api/socketio`) does not run in serverless Next deployments (active chat polling remains functional).
- **Containerization / IaC:** `.dockerignore` exists at repo root, but no `Dockerfile` is currently defined.

---

## 6. Troubleshooting

| Issue | Resolution |
|---|---|
| `TS2307: Cannot find module '@/frontend/assets/logo.png'` | `next-env.d.ts` is gitignored; run `npm run typecheck` (`npx next typegen && npx tsc --noEmit`) to generate image and route type declarations. |
| `next build` fails fetching `Plus Jakarta Sans` / `JetBrains Mono` | `next/font/google` requires outbound HTTPS access to `fonts.googleapis.com` during compilation; clear `.next` and rebuild with network access enabled. |
| `performance.test.ts` SLA threshold fluctuates | Avoid running heavy builds concurrently with Vitest and run `npx vitest run --no-file-parallelism`. |
| Peer dependency conflict on install | Ensure `.npmrc` (`legacy-peer-deps=true`) is present or pass `npm install --legacy-peer-deps`. |
