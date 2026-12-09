<div align="center">
  <img src="frontend/assets/logo.png" alt="LearnWave Logo" width="88" />
  <h1>LearnWave</h1>
  <p>
    <strong>AI-Powered Academic Learning, Peer Collaboration &amp; Mentorship Platform for VTU Students</strong>
  </p>
  <p>
    <a href="#platform-overview">Overview</a> &middot;
    <a href="#product-workspaces">Workspaces</a> &middot;
    <a href="#architecture">Architecture</a> &middot;
    <a href="#quick-start">Quick Start</a> &middot;
    <a href="docs/README.md">Full Documentation</a> &middot;
    <a href="docs/api-reference.md">API Reference</a>
  </p>
</div>

---

## Platform Overview

**LearnWave** replaces fragmented student chat groups, scattered PDF folders, and ad-hoc mentor referrals with a unified multi-role academic SaaS workspace built specifically around **VTU (Visvesvaraya Technological University)** branches, schemes, semesters, and exams.

### Product Workspaces

| Portal | Designed For | Core Capabilities |
|---|---|---|
| **Student Workspace** (`/student/*`) | Engineering undergraduates | AI Tutor & PDF RAG Q&amp;A, VTU notes & model paper hub, mentor discovery & session booking, 1:1 messaging, campus community feed, leaderboards, and XP/cosmetic progression. |
| **Mentor Studio** (`/mentor/*`) | Verified academic & industry mentors | Session availability management, earnings & payout tracking, student roster, VTU resource publishing, performance charts, and direct mentee messaging. |
| **Admin Console** (`/admin/*`) | Platform & institutional admins | Transactional mentor verification/approval workflow, content & public catalog moderation, targeted announcements, user directory, analytics, and per-role maintenance toggles. |

---

## Key Features & Implementation Status

Every capability below is verified directly against the current repository (`47` App Router pages, `67` HTTP API routes, `34` Prisma models):

### Production-Backed Modules
- **Hybrid Identity & Access Control:** Clerk (`@clerk/nextjs`) Google OAuth/SSO + credential login (`bcryptjs`, `jose` HS256 `httpOnly` cookie), JIT database synchronization (`/api/auth/sync`), `src/proxy.ts` route protection, and role-isolated portals (`STUDENT`, `MENTOR`, `ADMIN`, `COLLEGE_ADMIN`, `SUPER_ADMIN`).
- **Gemini AI Assistant & Document RAG (`/student/ai-assistant`):** Powered by `@google/generative-ai` (`gemini-2.5-flash` -> `gemini-2.5-flash-lite` -> `gemini-2.0-flash-exp` fallback chain), PDF chunking via `pdf-parse` (`document_chunks` in PostgreSQL), keyword/coverage retrieval with page citations (`/api/ai/rag-chat`), note summarization, concept explanations, assignment coaching, and interactive quiz generation + XP rewards.
- **Academic Resource Hub (`/resources`, `/student/resources`):** VTU scheme/branch/semester/module filtering, inline `<iframe>` PDF viewer, file streaming (`/api/uploads`), public catalog sharing, and rate-limited upvoting/downvoting.
- **Mentorship & Direct Messaging:** Approved mentor discovery (`/student/mentors`), session booking (`/api/mentors/book`, `/api/sessions/book`), ownership-protected cancellation (`/api/sessions/cancel`), and PostgreSQL-backed direct/session chat rooms (`/student/messages`, `/mentor/messages`).
- **Gamification & Cosmetics Engine:** Square-root XP progression (`level = floor(sqrt(xp / 100)) + 1`, capped at level `50`), daily action caps, login streak tracking, collector PNG avatar frames (`/frames/*.png` rendered by `FramedAvatar`), milestone titles, and global/monthly/branch leaderboards (`/student/leaderboard`).
- **Admin Governance Console:** Transactional mentor approvals (`/api/admin/mentors/approve`), resource moderation, targeted announcements, platform metrics, and global/role-scoped maintenance mode controls.

### Partial Modules & Client Prototypes (Transparent Status)
- **Messaging & Alert Transport:** Active chat rooms and notification bells currently synchronize via REST polling (`5s` messages, `20s` announcements, `120s` notifications). A Socket.IO server (`backend/server.ts`) is mounted at `/api/socketio`, while its client hook (`frontend/hooks/useRealtimeResources.ts`) is not wired into active UI pages yet.
- **Client Prototype Pages:** `/student/placement`, `/student/results`, and `/student/timetable` currently render sample client datasets (`mockResources`, `mockResults`, `mockTimetable`). `/api/student/dashboard` also returns placeholder summary counters, and `checkAchievementUnlocks()` in `backend/lib/xp-engine.ts` contains a `TODO` placeholder.
- **Payments:** Booking records persist `payments` schema structures (`RAZORPAY` / `WALLET`), while live Razorpay checkout/webhook verification is not integrated yet.

---

## Visual Assets & Product Previews

| Brand Mark | Onboarding & Auth Experience | Collector Avatar Frame |
| :---: | :---: | :---: |
| <img src="frontend/assets/logo.png" alt="LearnWave Brand Mark" width="120" /> | <img src="frontend/users/assets/auth-illustration.jpg" alt="LearnWave Authentication Visual" width="240" /> | <img src="public/frames/wonderpainter-solar.png" alt="Solar Wonderpainter Avatar Frame" width="120" /> |

> Live portal screenshots are not yet committed under `docs/screenshots/`; add captures for `landing-page.png`, `student-dashboard.png`, `ai-assistant.png`, `mentor-dashboard.png`, and `admin-portal.png` as needed.

---

## Architecture

```mermaid
flowchart LR
  User["Student / Mentor / Admin Browser"] --> Proxy["src/proxy.ts (Clerk + JWT + Maintenance Guard)"]
  Proxy --> Server["backend/server.ts (Next.js 16 + Socket.IO /api/socketio)"]
  Server --> App["src/app/ (47 Pages + 67 API Routes)"]
  App --> Core["backend/lib/ (Auth, Gemini AI, PDF RAG, XP, Rate Limit)"]
  Core --> PG[("PostgreSQL via Prisma ORM (34 models)")]
  Core --> Gemini["Google Gemini API"]
  User -. OAuth / SSO .-> Clerk["Clerk Auth"]
```

Deep dive into architecture, route maps, schemas, and security in the [`docs/`](docs/README.md) engineering suite:
- **[System Architecture & Codebase Map](docs/architecture.md)** — Modules, custom Socket.IO server, and exported functions.
- **[Frontend & Pages Inventory](docs/frontend-and-pages.md)** — All `47` routes, navigation shells, contexts, and components.
- **[HTTP API & Socket Reference](docs/api-reference.md)** — All `67` endpoints with methods, auth guards, and verified payloads.
- **[Database Schema & Scripts](docs/database-schema.md)** — All `34` Prisma models, `16` enums, ER diagram, and seed/admin scripts.
- **[Authentication, RBAC & Security](docs/auth-and-security.md)** — Hybrid Clerk + `jose` JWT flow, IDOR checks, and rate limiting.
- **[AI, RAG & Gamification Engines](docs/ai-rag-and-gamification.md)** — Gemini fallback pipeline, `document_chunks` RAG, and XP/cosmetic math.
- **[Development, CI/CD & Deployment](docs/development-ci-deployment.md)** — Environment setup, tests, `.github/workflows/ci.yml`, and serverless caveats.

---

## Tech Stack

| Category | Stack |
|---|---|
| **Framework & UI** | Next.js `16.2.4` (App Router, Turbopack), React `19`, TypeScript `5`, Tailwind CSS v4 (`@tailwindcss/postcss`, `tw-animate-css`), Framer Motion, Recharts, Lucide React, Sonner |
| **Backend & Real-Time** | Next.js Route Handlers, `tsx` custom Node server (`backend/server.ts`), Socket.IO `4.8.1`, Zod `4`, `pdf-parse` |
| **Database** | PostgreSQL + Prisma ORM `6.17.1` (`backend/prisma/schema.prisma`) |
| **Authentication** | Clerk (`@clerk/nextjs` `^7.11.0`) + `jose` (`HS256` JWT) + `bcryptjs` |
| **AI / LLM** | `@google/generative-ai` (`^0.24.1` — Google Gemini `2.5-flash` / `2.5-flash-lite` / `2.0-flash-exp`) |
| **Testing & CI** | Vitest `4.1.9` (`14` tests), `@vitest/coverage-v8`, ESLint `9`, GitHub Actions, `@vercel/analytics` |

---

## Quick Start

### Prerequisites
- **Node.js `>= 20.9.0`** (`Node 22 LTS` targeted in CI; verified locally on `v24.7.0`) and **`npm`**
- **PostgreSQL** database (local instance or hosted provider such as Neon)
- **Clerk** keys (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`) and a **Google Gemini API key** (`GEMINI_API_KEY`)

### Setup & Run

```bash
# 1. Clone and install dependencies (.npmrc enables legacy-peer-deps=true)
git clone https://github.com/lohithk001/LearnWave.git
cd LearnWave-main
npm install

# 2. Configure environment variables (fill in database, JWT_SECRET, Clerk, and Gemini keys)
cp .env.example .env

# 3. Generate Prisma Client and sync schema to PostgreSQL
npm run db:generate
npm run db:push

# 4. (Optional) Seed local admin, sample mentors, achievements, and avatar frames
npx tsx backend/scripts/create-admin.ts
node backend/scripts/seed-mentors.js
node backend/scripts/seed-gamification.js
npx tsx backend/scripts/seed/seed-cosmetics.ts

# 5. Start development server (Next.js + Socket.IO on http://127.0.0.1:3000)
npm run dev
```

For full environment variable tables, troubleshooting, and deployment instructions (Custom Node Server vs. Vercel Serverless), see **[docs/development-ci-deployment.md](docs/development-ci-deployment.md)**.

---

## Quality Checks & Verification

```bash
npm run typecheck                       # Generate Next.js route/image types + run tsc --noEmit
npm run lint                            # ESLint across src, frontend, and backend
npx vitest run --no-file-parallelism    # Unit, API smoke/IDOR, and performance SLA tests (14 tests)
npm run build                           # Optimized Next.js Turbopack production build
```

GitHub Actions (`.github/workflows/ci.yml`) enforces `prisma generate`, `next typegen`, `tsc --noEmit`, `eslint`, sequential `vitest`, and `next build` on every push/PR to `main` and `master`.

---

## Security & License

- **Security:** `JWT_SECRET` is required at runtime without fallbacks, passwords use `bcryptjs` (`12` rounds), cookies are `httpOnly`, and APIs enforce `requireAdminSession`, `requireMentorSession`, participant verification, and sliding-window rate limiting (`backend/lib/rate-limit.ts`). Report vulnerabilities privately via GitHub Security Advisories (`lohithk001/LearnWave`). See [docs/auth-and-security.md](docs/auth-and-security.md).
- **License:** No `LICENSE` file is currently present in this repository. All rights remain reserved unless a license is added.
