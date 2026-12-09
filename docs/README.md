# LearnWave Technical Documentation

Welcome to the engineering documentation suite for **LearnWave** — an AI-powered academic learning, mentorship, and collaboration platform designed for VTU (Visvesvaraya Technological University) students, mentors, and administrators.

Every document in this directory is grounded in verified source files across `src/`, `frontend/`, `backend/`, `prisma/`, `tests/`, and `.github/`.

---

## Documentation Index

| Guide | Description |
|---|---|
| **[System Architecture](architecture.md)** | High-level design, directory map (`322` files), custom HTTP + Socket.IO server (`backend/server.ts`), request lifecycle, module dependency boundaries, and complete exported function reference for `backend/lib/` and `frontend/lib/`. |
| **[Frontend & App Router Pages](frontend-and-pages.md)** | All `47` App Router pages (`/`, `/resources`, `/auth/*`, `/onboarding`, `/student/*`, `/mentor/*`, `/admin/*`), layouts, navigation shells (`FloatingDock`, `WorkspaceTopBar`), React contexts, hooks, UI components, and DB-backed vs. client-prototype status. |
| **[API Reference](api-reference.md)** | Complete endpoint specification for all `67` `/api/*` REST route handlers across 8 domain modules, including HTTP methods, auth/RBAC guards, rate limits, verified request/response shapes, and `/api/socketio` events. |
| **[Database Schema & Scripts](database-schema.md)** | PostgreSQL + Prisma schema reference covering all `34` models, `16` enums, entity-relationship diagram, `backend/lib/db.ts` alias layer, migrations, and CLI seed/admin/debug scripts under `backend/scripts/`. |
| **[Authentication, RBAC & Security](auth-and-security.md)** | Hybrid Clerk + `jose` HS256 JWT architecture, `syncClerkUser()` provisioning, `src/proxy.ts` middleware protection and maintenance mode routing, `backend/lib/auth.ts` RBAC helpers, IDOR checks, and rate limiting. |
| **[AI, RAG & Gamification Engines](ai-rag-and-gamification.md)** | Google Gemini provider chain (`GeminiProvider`), `pdf-parse` document chunking, PostgreSQL keyword-based RAG retrieval, `awardXP()` level progression (`MAX_LEVEL = 50`), streak engine, and collector cosmetic frames. |
| **[Development, CI/CD & Deployment](development-ci-deployment.md)** | Local setup, `.env.example` variable reference, `package.json` scripts, Vitest unit/smoke/SLA suites (`14` tests), GitHub Actions `.github/workflows/ci.yml` stages, Node vs. Vercel serverless deployment caveats, and troubleshooting. |

---

## Quick Links

- [Root Product README](../README.md)
- [Environment Template](../.env.example)
- [CI Pipeline Configuration](../.github/workflows/ci.yml)
- [Canonical Prisma Schema](../backend/prisma/schema.prisma)
