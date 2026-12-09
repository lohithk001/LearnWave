# LearnWave

AI-powered academic learning, mentorship, and peer collaboration platform built for VTU (Visvesvaraya Technological University) students, mentors, and administrators.

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Features](#2-features)
- [3. Screenshots & Product Preview](#3-screenshots--product-preview)
- [4. Technology Stack](#4-technology-stack)
- [5. System Architecture](#5-system-architecture)
- [6. Repository Structure](#6-repository-structure)
- [7. Prerequisites](#7-prerequisites)
- [8. Installation & Setup](#8-installation--setup)
- [9. Environment Variables](#9-environment-variables)
- [10. API Documentation](#10-api-documentation)
- [11. Database Documentation](#11-database-documentation)
- [12. Authentication & Authorization](#12-authentication--authorization)
- [13. AI & RAG Architecture](#13-ai--rag-architecture)
- [14. Development Workflow](#14-development-workflow)
- [15. Deployment](#15-deployment)
- [16. Contribution Guidelines](#16-contribution-guidelines)
- [17. Security](#17-security)
- [18. License & Acknowledgements](#18-license--acknowledgements)

---

## 1. Project Overview

**LearnWave** consolidates VTU academic study resources, AI-assisted tutoring and quiz preparation, peer community discussions, 1:1 mentor booking, direct messaging, and XP-based gamification into a unified Next.js full-stack application.

### Problem Statement & Purpose
Engineering students across affiliated VTU campuses often rely on fragmented chat groups for lecture notes, question papers, circulars, peer help, and mentor guidance. LearnWave centralizes those workflows in role-scoped workspaces for:
- **Students:** Access curated VTU notes and model papers, study with a Google Gemini tutor grounded in uploaded PDFs, earn XP/cosmetics, connect with study circles, and book verified mentors.
- **Mentors:** Manage mentorship availability and session tracks, review enrolled students, upload academic resources, track earnings, and message mentees.
- **Administrators (`ADMIN`, `COLLEGE_ADMIN`, `SUPER_ADMIN`):** Review and approve mentor applications, moderate uploaded resources, broadcast targeted announcements, inspect analytics, and toggle role-specific maintenance modes.

### Key Differentiators
- **VTU-Focused Curriculum Organization:** Resource categorization and AI prompts tailored to VTU branches, schemes (`2025` scheme metadata), semesters (`1–8`), subjects, and modules.
- **Hybrid Authentication:** Combines Clerk (Google OAuth / SSO + social flows) with first-party `jose` HS256 JWT `httpOnly` cookie authentication synced into PostgreSQL.
- **Document-Grounded AI Tools:** PDF chunking stored directly in PostgreSQL (`document_chunks`) with source page citations, plus dedicated AI quiz, note summarization, concept explanation, and assignment coaching workflows.
- **Role-Isolated Workspaces:** Dedicated portals under `/student`, `/mentor`, and `/admin` protected by server-side proxy middleware and role guards.

---

## 2. Features

Features below reflect actual implementations verified in the codebase, distinguishing database-backed production capabilities from partial or client-prototype views.

### Student Experience
- **Implemented:** Student workspace shell (`/student` and dedicated sub-routes) with configurable floating sidebar / mobile bottom dock navigation, global search command bar, Dark/Light mode toggle, profile management (`/student/profile`), avatar uploads (local disk + Base64 DB fallback), password updates, and notification preferences (`/student/settings`).
- **Implemented:** Onboarding wizard (`/onboarding`) capturing VTU branch, semester, college, USN, or mentor application details after Clerk sign-in.
- **Partial / Prototype:** `/student/placement`, `/student/results`, and `/student/timetable` currently render client-side sample datasets (`mockResources`, `mockResults`, `mockTimetable`). `/api/student/dashboard` also returns placeholder counters (`studyStreak`, `avgScore`, `completedQuizzes`, `enrolledSubjects`) while `/student/gamification` and `/student/rewards` read live progress from `/api/gamification/*`.

### Academic Resources
- **Implemented:** Public resource catalog (`/resources`) and authenticated student resource hub (`/student/resources`) filtered by branch, semester, subject, module, scheme, and model-paper flags; inline PDF preview (`<iframe>`), download tracking, rate-limited upvoting/downvoting (`/api/resources/rate`), and file streaming (`/api/uploads`, `/api/uploads/resources/[...path]`).

### AI-Powered Learning
- **Implemented:** Google Gemini (`@google/generative-ai`) assistant (`/student/ai-assistant`) with:
  - Conversational AI Tutor supporting local thread history, Web Speech API voice input, and optional PDF RAG context (`POST /api/ai/chat`, `POST /api/ai/rag-chat`).
  - Study Note Summarizer & Concept Explainer (`POST /api/ai/summarize`, `POST /api/ai/explain`).
  - Interactive AI Quiz Practice (`/student/quiz`, `POST /api/ai/generate-quiz`) with XP awards (`POST /api/student/quiz/submit`) and static fallback questions if AI calls fail.
  - Assignment Coach (`POST /api/ai/assignment-help`).

### Community & Collaboration
- **Implemented:** Community feed (`/student/community`, `/student/forum`) with tagged posts, likes (`GET`/`PATCH /api/student/community`, `POST /api/student/community/post`), study groups directory (`GET`/`POST`/`PATCH /api/student/community/groups`), and college rankings (`/api/community/college-rankings`).

### Mentorship & Sessions
- **Implemented:** Approved mentor directory (`/student/mentors`, `GET /api/mentors`) with profile drawer, session booking (`POST /api/mentors/book`, `POST /api/sessions/book`), ownership-checked cancellation (`POST /api/sessions/cancel`), and dedicated Mentor Portal routes (`/mentor/dashboard`, `/mentor/students`, `/mentor/sessions`, `/mentor/earnings`, `/mentor/resources`, `/mentor/performance`, `/mentor/profile`, `/mentor/settings`).
- **Partial:** `payments` schema defines `RAZORPAY` and `WALLET` methods, and bookings generate meeting links and `SESSION` chat rooms, but live Razorpay checkout/webhook verification is not integrated.

### Messaging & Notifications
- **Implemented:** Student and Mentor direct/session messaging (`/student/messages`, `/mentor/messages`) backed by PostgreSQL `chat_rooms` and `chat_messages` (`/api/messages/init`, `/api/messages/rooms`, `/api/messages/rooms/[roomId]`, `/api/messages/send`), plus system announcement feeds (`/student/announcements`, `NotificationBell`).
- **Implementation Note:** Active chat and alert UI components currently fetch updates via HTTP REST polling (`5s` message polling, `20s` announcement polling, `120s` bell refresh). A Socket.IO server (`backend/server.ts` + `backend/lib/socket.ts`) is mounted at `/api/socketio` with basic room join/echo and resource update broadcast helpers, while the client hook (`frontend/hooks/useRealtimeResources.ts`) is not wired into active pages.

### Gamification & Leaderboards
- **Implemented:** Level progression (`level = floor(sqrt(xp / 100)) + 1`, capped at level 50) in `backend/lib/xp-engine.ts` and `frontend/lib/xp-config.ts`; daily action caps (e.g., `LOGIN` +10 XP 1x/day, `WATCH_VIDEO` +25 XP 5x/day, `FORUM_POST` +10 XP 5x/day, `QUIZ_COMPLETED` +50 XP, `QUIZ_SCORE_90` +30 XP, `ASSIGNMENT_SUBMITTED` +80 XP 1x/day); login streak tracking (`backend/lib/streak-engine.ts`); level-path roadmap (`/student/rewards`); collector avatar frames (`/student/profile/customization`, `public/frames/*.png`) & unlocked titles; global, monthly, and branch leaderboards (`/student/leaderboard`).
- **Partial / Planned:** Automatic achievement unlocking (`checkAchievementUnlocks` in `backend/lib/xp-engine.ts`) and streak freezes (`streak-engine.ts`) contain `TODO` placeholders; `/api/gamification/missions` and `/api/gamification/achievements` query seeded rows in PostgreSQL.

### Administration & Management
- **Implemented:** Admin portal (`/admin` and `/admin/users`, `/admin/mentors`, `/admin/sessions`, `/admin/resources`, `/admin/announcements`, `/admin/analytics`, `/admin/settings`, `/admin/profile`) supporting user management, atomic mentor application approval/rejection/revocation with notification creation (`/api/admin/mentors/approve`), resource approval/upload/download, session status/link updates, announcement publishing, platform analytics, and global or per-role (`student`, `mentor`, `admin`) maintenance mode toggles.

---

## 3. Screenshots & Product Preview

Verified assets currently stored in the repository:

| Brand Mark (`frontend/assets/logo.png`) | Auth Illustration (`frontend/users/assets/auth-illustration.jpg`) | Collector Avatar Frame (`public/frames/wonderpainter-solar.png`) |
| :---: | :---: | :---: |
| <img src="frontend/assets/logo.png" alt="LearnWave Logo" width="160" /> | <img src="frontend/users/assets/auth-illustration.jpg" alt="LearnWave Auth Illustration" width="220" /> | <img src="public/frames/wonderpainter-solar.png" alt="Solar Wonderpainter Avatar Frame" width="160" /> |

Full-page application screenshots are not yet committed to the repository. Expected preview assets can be added under `docs/screenshots/`:
- `docs/screenshots/landing-page.png` — Public landing page (`/`)
- `docs/screenshots/student-dashboard.png` — Student workspace (`/student`)
- `docs/screenshots/ai-assistant.png` — Gemini tutor & RAG study tools (`/student/ai-assistant`)
- `docs/screenshots/mentor-dashboard.png` — Mentor analytical board (`/mentor/dashboard`)
- `docs/screenshots/admin-portal.png` — Admin management console (`/admin`)

---

## 4. Technology Stack

Versions below are verified from `package.json` and `package-lock.json`:

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js `16.2.4` (App Router, Turbopack), React `19.2.0` (`^19.0.0`), TypeScript `^5`, Tailwind CSS `^4` (`@tailwindcss/postcss`), `tw-animate-css`, Framer Motion `^12.23.2`, Lucide React `^0.525.0`, Recharts `^2.15.4`, `react-markdown`, `sonner` |
| **Backend** | Next.js App Router Route Handlers (`src/app/api/**`), Custom Node HTTP wrapper via `tsx` (`backend/server.ts`), Zod `^4.0.2`, `pdf-parse` `^1.1.1` |
| **Database & ORM** | PostgreSQL, Prisma `^6.11.1` (`prisma` / `@prisma/client` `6.17.1` installed) |
| **Authentication** | `@clerk/nextjs` `^7.11.0`, `jose` `^6.1.3` (HS256 JWT), `bcryptjs` `^3.0.2` |
| **AI / LLM Integration** | `@google/generative-ai` `^0.24.1` (Google Gemini 2.5/2.0 models) |
| **Real-Time & Polling** | `socket.io` `^4.8.1` (`/api/socketio` server) + REST polling in chat/notification UI |
| **Caching & Queues** | In-memory sliding-window rate limiter (`backend/lib/rate-limit.ts`) and 30s in-memory maintenance settings cache in `src/proxy.ts`. No Redis or external job queue is configured. |
| **Storage** | Local filesystem (`uploads/resources/`, `public/uploads/avatars/`) with Base64 DB fallback for student avatars on serverless hosts |
| **Tooling & Testing** | Vitest `^4.1.9`, `@vitest/coverage-v8` `^4.1.10`, ESLint `^9`, `eslint-config-next` `15.3.5`, `nodemon` |
| **CI/CD & Telemetry** | GitHub Actions (`.github/workflows/ci.yml`), `@vercel/analytics` `^2.0.1` |

---

## 5. System Architecture

### High-Level Architecture

```mermaid
flowchart TB
  Client["Browser / Next.js Client (React 19 + ClerkProvider + AuthContext)"]
  Proxy["src/proxy.ts (clerkMiddleware + JWT check + maintenance guard)"]
  Server["backend/server.ts (Custom HTTP Server: Next.js + Socket.IO /api/socketio)"]
  App["src/app/ (47 Pages + 67 API Route Handlers)"]
  BackendLib["backend/lib/ (auth, db, ai-config, pdf-processor, xp-engine, socket)"]
  DB[("PostgreSQL via Prisma ORM (26 models)")]
  Clerk["Clerk Auth Cloud (OAuth / SSO)"]
  Gemini["Google Gemini API"]
  Disk[("Local Disk / Base64 Avatar Fallback")]

  Client --> Proxy
  Proxy --> Server
  Server --> App
  App --> BackendLib
  BackendLib --> DB
  BackendLib --> Gemini
  BackendLib --> Disk
  Client -. OAuth / Session .-> Clerk
  BackendLib -. Server Session Sync .-> Clerk
```

### Request, Auth, AI RAG & Messaging Flows

```mermaid
sequenceDiagram
  autonumber
  participant U as Browser UI
  participant P as src/proxy.ts
  participant API as /api/* Handler
  participant Auth as backend/lib/auth.ts
  participant DB as PostgreSQL (Prisma)
  participant AI as Gemini API

  U->>P: HTTP request with Clerk session / httpOnly token cookie
  P->>P: Verify Clerk auth() or JWT cookie + role maintenance check
  P->>API: Forward request
  API->>Auth: getAuthenticatedSession / requireAdminSession / requireMentorSession
  Auth->>DB: syncClerkUser() or lookup user by JWT userId
  alt AI RAG Request (/api/ai/rag-chat)
    API->>DB: searchDocumentChunks() keyword match in document_chunks
    DB-->>API: Top page-cited chunks
    API->>AI: Prompt + retrieved chunks via GeminiProvider
    AI-->>API: Grounded answer
  else Standard CRUD / Messaging / Gamification
    API->>DB: Prisma queries / awardXP() / chat_messages insert
    DB-->>API: Persisted records
  end
  API-->>U: JSON response
```

### Architecture Notes
- **Frontend-to-Backend Communication:** Pages and feature modules under `frontend/` call relative `/api/*` Next.js endpoints using `fetch` with `credentials: 'include'` (and Bearer token headers where passed from `AuthContext`).
- **Background Processing:** PDF text extraction (`POST /api/resources/process`) runs synchronously per request or in batch from the CLI (`npm run process-pdfs`).

---

## 6. Repository Structure

Active application code is organized around `src/app/`, `frontend/`, and `backend/`:

```text
LearnWave-main/
├── .github/
│   └── workflows/ci.yml          # GitHub Actions CI pipeline
├── backend/
│   ├── lib/                      # Server engines: ai-config, ai-route-utils, auth, db, logger,
│   │                             #   pdf-processor, rate-limit, socket, streak-engine, xp-engine
│   ├── prisma/
│   │   ├── migrations/           # Historical SQL migrations
│   │   └── schema.prisma         # Canonical Prisma schema (configured in package.json#prisma)
│   ├── scripts/                  # Admin/test user creation, seeders, PDF batch script, debug tools
│   └── server.ts                 # Custom HTTP + Next.js + Socket.IO server entry point
├── frontend/
│   ├── admin/                    # Admin portal views (AdminPageShell, AnalyticsView, MentorsView, ...)
│   ├── assets/                   # Brand assets (logo.png)
│   ├── components/
│   │   ├── landing/              # Public landing page sections (Hero, Nav, Footer, ...)
│   │   ├── layout/               # DashboardLayout, FloatingDock, Sidebar, WorkspaceTopBar
│   │   └── ui/                   # Radix / shadcn primitives + FramedAvatar
│   ├── contexts/                 # AuthContext (Clerk + JWT sync), UIContext
│   ├── hooks/                    # Active hooks (useRealtimeUpdates, use-toast)
│   ├── lib/                      # Client helpers (xp-config, level-rewards, avatar-frames, vtu-*)
│   ├── mentors/                  # Mentor workspace views (MentorDashboard, MentorMessages, ...)
│   ├── students/                 # Student views (WelcomeCard, AIAssistant, ResourceHub, Community, ...)
│   ├── styles/globals.css        # Active Tailwind CSS v4 stylesheet & theme tokens
│   └── users/                    # Auth & onboarding UI (SignInForm, SignUpForm, OnboardingFlow, assets)
├── prisma/                       # Root Prisma schema copy & migrations (kept in sync with backend/prisma)
├── public/
│   ├── frames/                   # Collector avatar frame PNG overlays
│   ├── logo.png
│   └── robots.txt
├── src/
│   ├── app/
│   │   ├── (public)/             # /, /resources, /maintenance, /onboarding, /auth/*
│   │   ├── admin/                # /admin and 8 sub-routes
│   │   ├── mentor/               # /mentor and 9 sub-routes
│   │   ├── student/              # /student and 16 sub-routes
│   │   ├── api/                  # 67 REST route handlers
│   │   └── layout.tsx            # Root ClerkProvider + AuthProvider + UIProvider layout
│   └── proxy.ts                  # Request middleware (Clerk + JWT + maintenance + role routing)
├── tests/
│   ├── api/smoke.test.ts         # Mocked API route smoke + IDOR tests (7 tests)
│   ├── lib/auth.test.ts          # Password hashing & JWT unit tests (4 tests)
│   └── metrics/performance.test.ts # JWT, XP formula, and bcrypt latency SLA tests (3 tests)
├── .env.example                  # Environment variable template
├── .npmrc                        # Sets legacy-peer-deps=true for peer dependency compatibility
├── eslint.config.mjs             # ESLint 9 flat configuration
├── next.config.ts                # Next.js 16 configuration
├── package.json                  # Project dependencies and scripts
├── tsconfig.json                 # TypeScript configuration (@/* -> src/*, @/frontend/*, @/backend/*)
└── vitest.config.ts              # Vitest alias and test environment setup
```

---

## 7. Prerequisites

- **Node.js:** `>= 20.9.0` (required by `next@16.2.4` and `@clerk/nextjs@7.11.0`; CI targets Node.js `22`, local runtime verified on `v24.7.0`)
- **Package Manager:** `npm` (repository uses `package-lock.json` and `.npmrc` with `legacy-peer-deps=true`)
- **Database:** PostgreSQL instance (local PostgreSQL or hosted PostgreSQL such as Neon)
- **External Services:**
  - **Clerk** application (for `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`)
  - **Google Gemini API** key (for AI tutoring, quiz generation, summarization, and RAG responses)
- **Redis / Queue Broker:** Not required.

---

## 8. Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/lohithk001/LearnWave.git
cd LearnWave-main
```

### 2. Install dependencies

```bash
npm install
```

*(If installing manually without reading `.npmrc`, pass `--legacy-peer-deps`.)*

### 3. Configure environment variables

Copy `.env.example` to `.env` (or `.env.local`) and fill in your local credentials:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

*(Helper scripts `backend/scripts/create-env-local.bat` and `backend/scripts/create-env-local.ps1` also exist for generating `.env.local` templates.)*

### 4. Start PostgreSQL & run database setup

Ensure PostgreSQL is running and `DATABASE_URL` is configured, then generate the Prisma client and sync the schema:

```bash
npm run db:generate
npm run db:push
```

Or apply historical migrations cleanly:

```bash
npx prisma migrate deploy --schema=backend/prisma/schema.prisma
```

### 5. Seed initial data (optional / recommended for local dev)

```bash
# Create default test admin (admin@learnwave.com / admin123)
npx tsx backend/scripts/create-admin.ts

# Create sample student user
npx tsx backend/scripts/create-test-user.ts

# Seed mentors, gamification achievements/avatars, and cosmetic avatar frames
node backend/scripts/seed-mentors.js
node backend/scripts/seed-gamification.js
npx tsx backend/scripts/seed/seed-cosmetics.ts
```

### 6. Start the development server

```bash
npm run dev
```

This starts `backend/server.ts` via `nodemon` + `tsx` on `http://127.0.0.1:3000` (HTTP + Socket.IO at `/api/socketio`).

### 7. Build and run production bundle

```bash
npm run build
npm run start
```

*(Note: `npm run build` fetches `Plus Jakarta Sans` and `JetBrains Mono` from Google Fonts via `next/font/google` during compilation and requires outbound HTTPS access.)*

---

## 9. Environment Variables

Defined in [`.env.example`](.env.example):

| Variable | Required | Used By | Purpose | Example Placeholder |
|---|---|---|---|---|
| `DATABASE_URL` | **Yes** | Prisma ORM / Backend / Scripts | PostgreSQL connection string | `postgresql://user:password@localhost:5432/learnwave?schema=public` |
| `JWT_SECRET` | **Yes** | `backend/lib/auth.ts`, `src/proxy.ts` | HS256 signing & verification secret (`>= 32` chars; throws if unset) | `replace-with-a-secure-random-secret` |
| `GEMINI_API_KEY` | **Yes** (for AI) | `backend/lib/ai-config.ts` | Google Generative AI key; AI features return `503` if omitted | `replace-with-your-gemini-api-key` |
| `GEMINI_MODEL` | Optional | `backend/scripts/debug/test-gemini.ts` | Optional model override for Gemini debug script | `gemini-2.0-flash` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | **Yes** (for Clerk UI) | `@clerk/nextjs` Client / Middleware | Public Clerk project key | `pk_test_replace_with_your_publishable_key` |
| `CLERK_SECRET_KEY` | **Yes** (for Clerk Server) | `@clerk/nextjs/server` | Server-side Clerk authentication & account deletion key | `sk_test_replace_with_your_secret_key` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Optional | `@clerk/nextjs` | Sign-in route path (layout defaults to `/auth/login`) | `/auth/login` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Optional | `@clerk/nextjs` | Sign-up route path (layout defaults to `/auth/register`) | `/auth/register` |
| `NODE_ENV` | Optional | Next.js / `db.ts` / cookies | Runtime mode (`development` enables Prisma query logging; `production` enforces secure cookies) | `development` |

---

## 10. API Documentation

LearnWave exposes **67** App Router HTTP endpoints under `/api/*`. No separate OpenAPI/Swagger specification exists in the repository.

### Auth Legend
- **Public:** No session token required.
- **Auth:** Requires valid Clerk session or `token` (`httpOnly` cookie or `Authorization: Bearer <jwt>`) via `getAuthenticatedSession` / `authenticateAIRequest` / `verifyToken`.
- **Bearer:** Explicitly checks `Authorization: Bearer <token>` header.
- **Mentor:** Requires `requireMentorSession` (`MENTOR` with `approved: true`, or admin role).
- **Admin:** Requires `requireAdminSession` (`ADMIN`, `COLLEGE_ADMIN`, or `SUPER_ADMIN`).

### Authentication & Health

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check (`{ "message": "Good!" }`) |
| `POST` | `/api/auth/login` | Public | Credential login; sets `httpOnly` cookie `token`, awards daily login XP & updates streak |
| `POST` | `/api/auth/register` | Public | Student/Mentor registration; creates profile (and unapproved mentor row if `role: MENTOR`) |
| `POST` | `/api/auth/logout` | Public | Clears `token` cookie |
| `GET` | `/api/auth/me` | Auth | Returns current user profile, XP/level, equipped frame, and fresh JWT |
| `POST` | `/api/auth/sync` | Auth (Clerk) | Syncs Clerk OAuth user into Prisma, updates onboarding fields, issues `token` cookie |

<details>
<summary>Verified Auth & AI Request/Response Examples</summary>

**`POST /api/auth/login`**
```json
// Request
{
  "email": "student@learnwave.com",
  "password": "your-password",
  "role": "STUDENT"
}

// Response (200)
{
  "message": "Login successful",
  "user": {
    "id": "...",
    "email": "student@learnwave.com",
    "name": "Test Student",
    "role": "STUDENT",
    "usn": "1CS21CS001",
    "branch": "CSE",
    "semester": 5,
    "equippedFrame": null
  },
  "token": "<jwt>"
}
```

**`POST /api/ai/rag-chat`**
```json
// Request
{
  "question": "Explain binary search tree deletion cases",
  "useInternalResources": true,
  "subject": "Data Structures",
  "semester": 3
}

// Response (200)
{
  "response": "...",
  "sources": [
    {
      "id": "...",
      "resourceId": "...",
      "resourceTitle": "Module 3 Notes",
      "fileName": "ds-mod3.pdf",
      "fileUrl": "/uploads/resources/...",
      "pageNumber": 12,
      "preview": "...",
      "relevanceScore": 4.2
    }
  ],
  "usedInternalResources": true
}
```

</details>

### Student Portal

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/student/dashboard` | Auth (JWT) | Student profile summary + placeholder activity stats (`TODO`) |
| `PUT` | `/api/student/profile` | Auth | Update profile details (`first_name`, `last_name`, `branch`, `semester`, `university`, `college`, `bio`) |
| `POST` / `DELETE` | `/api/student/profile/avatar` | Auth | Upload avatar (disk + Base64 DB fallback) or remove avatar |
| `GET` / `PATCH` | `/api/student/profile/frame` | Auth | Sync unlocked cosmetic frames and equip/unequip `frameKey` |
| `PATCH` | `/api/student/profile/title` | Auth | Equip unlocked milestone title |
| `GET` / `PUT` | `/api/student/settings/notifications` | Auth | Read/update `user_settings` notification toggles |
| `PUT` | `/api/student/settings/password` | Auth | Update bcrypt password hash |
| `DELETE` | `/api/student/account` | Auth | Delete user account in Clerk (if linked) and Prisma |
| `GET` / `POST` | `/api/student/resources` | Bearer | Query resources (`semester`, `subject`, `type`) or subject counts |
| `GET` | `/api/student/announcements` | Bearer | Fetch active announcements targeting `STUDENT` |
| `GET` | `/api/student/circulars` | Bearer | Fetch `CIRCULAR` resources |
| `GET` / `PATCH` | `/api/student/community` | Auth | Fetch community feed (`posts`, `studyGroups`, `events`) or like a post |
| `POST` | `/api/student/community/post` | Auth | Create forum post + award `FORUM_POST` XP |
| `GET` / `POST` / `PATCH` | `/api/student/community/groups` | Auth | List, create, or join `study_groups` |
| `POST` | `/api/student/quiz/submit` | Auth | Submit quiz score + award `QUIZ_COMPLETED` / `QUIZ_SCORE_90` XP |

### AI & RAG

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/ai/providers` | Public | List active AI providers (`["gemini"]`) |
| `POST` | `/api/ai/chat` | Auth | Multi-turn Gemini academic chat (`smart-tutor`, `summarizer`, `exam-prep`, `code-debugger`, etc.) |
| `POST` | `/api/ai/rag-chat` | Auth | Retrieve matching `document_chunks` and answer with source page citations |
| `POST` | `/api/ai/summarize` | Auth | Summarize notes by subject, topic, and length |
| `POST` | `/api/ai/explain` | Auth | Explain concept or debug code/problems |
| `POST` | `/api/ai/generate-quiz` | Auth | Generate JSON array of 4-option multiple-choice questions |
| `POST` | `/api/ai/assignment-help` | Auth | Step-by-step guidance for assignments |

### Resources, Uploads & Announcements

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/resources` | Auth | Authenticated resource search |
| `GET` | `/api/resources/public` | Public | Publicly approved study resources catalog |
| `POST` | `/api/resources/process` | Bearer | Extract PDF text & populate `document_chunks` for a `resourceId` |
| `POST` | `/api/resources/rate` | Auth | Upvote/downvote a resource (rate-limited: 10/min per user) |
| `GET` | `/api/uploads` | Auth / Public* | Stream resource file by `?id=` (*allows public approved resources, rate-limited: 20/hr per IP) |
| `GET` | `/api/uploads/resources/[...path]` | Public | Serve stored files from `uploads/resources/` |
| `GET` | `/api/announcements` | Auth | Role-aware active announcements feed |
| `GET` | `/api/settings/public` | Public | Maintenance flags (`maintenanceMode`, `studentMaintenanceMode`, `mentorMaintenanceMode`, `adminMaintenanceMode`) |

### Gamification & Rankings

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/gamification/progress` | Auth | User XP, level, next-level XP, streak, achievement count, equipped avatar, rank |
| `GET` | `/api/gamification/leaderboard` | Auth | `all-time`, `monthly`, or branch/semester student rankings |
| `GET` | `/api/gamification/achievements` | Auth | Achievement definitions merged with user unlock status |
| `GET` / `POST` | `/api/gamification/avatars` | Auth | List or equip unlocked avatars |
| `GET` | `/api/gamification/missions` | Auth | Active daily/weekly missions with user progress |
| `GET` | `/api/community/college-rankings` | Auth | Aggregated student XP rankings grouped by college |

### Mentorship, Sessions & Messaging

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/mentors` | Public | Browse approved mentors (`subject`, `expertise`, `search`) |
| `GET` / `POST` | `/api/mentors/book` | Auth | List or create mentor booking + session chat room |
| `GET` | `/api/sessions` | Auth | List user's bookings (student or mentor scope) |
| `POST` | `/api/sessions/book` | Auth | Book a `mentor_sessions` slot |
| `POST` | `/api/sessions/cancel` | Auth | Cancel a booking (enforces student/mentor ownership or admin) |
| `POST` | `/api/messages/init` | Auth | Find or create 1:1 `SESSION` chat room with target user |
| `GET` | `/api/messages/rooms` | Auth | List active chat rooms where caller is a participant |
| `GET` | `/api/messages/rooms/[roomId]` | Auth | Fetch messages inside room (enforces participant check) |
| `POST` | `/api/messages/send` | Auth | Send message to room (enforces participant check) |

### Mentor Portal

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/mentor/dashboard` | Mentor | Earnings, student count, rating, sessions, contribution heatmap data |
| `GET` | `/api/mentor/students` | Mentor | Unique students booked with this mentor |
| `GET` / `PATCH` | `/api/mentor/sessions` | Mentor | Manage mentor sessions & booking statuses / meeting links |
| `GET` | `/api/mentor/earnings` | Mentor | Session payout summary and ledger |
| `GET` / `POST` / `DELETE` | `/api/mentor/resources` | Mentor | Upload, list, and delete mentor-submitted notes |
| `GET` / `PUT` | `/api/mentor/profile` | Mentor | Read/update mentor profile (`expertise_areas`, `hourly_rate`, `bio`, `resume_url`) |
| `GET` / `PUT` | `/api/mentor/settings` | Mentor | Availability toggle and notification settings |

### Admin Portal

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/admin/analytics` | Admin | Platform user counts, active sessions, mentor stats, and revenue metrics |
| `GET` / `DELETE` | `/api/admin/users` | Admin | Search/paginated user directory & account removal |
| `GET` | `/api/admin/mentors` | Admin | List mentor applications (`pending`, `approved`, `rejected`, branch/search filters) |
| `POST` | `/api/admin/mentors/approve` | Admin | Transactionally approve/reject/revoke mentor role + send notification |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/admin/resources` | Admin | Upload, approve/toggle public library status, list, or delete resources |
| `POST` | `/api/admin/resources/[id]/download` | Auth | Increment resource download counter (`ADMIN` / `STUDENT` / `MENTOR`) |
| `GET` / `PATCH` | `/api/admin/sessions` | Admin | Inspect and update booking status / meeting links |
| `GET` / `POST` / `DELETE` | `/api/admin/announcements` | Admin | Create/list/delete announcements with branch, year, and role targeting |
| `GET` / `PUT` | `/api/admin/settings` | Admin | Update `platform_settings` feature flags & maintenance toggles |

---

## 11. Database Documentation

- **Database:** PostgreSQL
- **ORM:** Prisma (`backend/prisma/schema.prisma`, pointed to via `package.json#prisma.schema`; mirrored copy in `prisma/schema.prisma`)

### Schema Overview (`26` Models, `15` Enums)

| Domain | Models | Key Relationships |
|---|---|---|
| **Identity & Settings** | `users`, `user_profiles`, `user_settings`, `platform_settings` | `users` has 1:1 `user_profiles`, 1:1 `user_settings`, optional unique `clerk_id` and `usn`, nullable `password_hash`, and `UserRole` (`STUDENT`, `MENTOR`, `ADMIN`, `COLLEGE_ADMIN`, `SUPER_ADMIN`). |
| **Mentorship & Billing** | `mentors`, `mentor_sessions`, `bookings`, `payments` | `users` 1:1 `mentors` -> 1:N `mentor_sessions` -> 1:N `bookings` (linked to student `users`) -> optional 1:1 `payments` (`RAZORPAY` / `WALLET`). |
| **Resources & RAG** | `resources`, `document_chunks`, `notes`, `ai_chat_history`, `results_snapshots` | `resources` 1:N `document_chunks` (indexed on `[resource_id]` and `[resource_id, page_number]`, cascade delete). |
| **Messaging & Notices** | `chat_rooms`, `chat_messages`, `announcements`, `notification` | `chat_rooms` 1:N `chat_messages` (`participant_ids` array, `RoomType` enum). |
| **Community** | `community_posts`, `study_groups`, `community_events` | `users` 1:N `community_posts` (`tags[]`, `likes`, `comments`). |
| **Gamification & Cosmetics** | `user_progress`, `user_streak`, `achievement`, `user_achievement`, `avatar`, `user_avatar`, `mission`, `user_mission`, `leaderboard_entry`, `reward`, `user_reward`, `user_activity_log`, `cosmetic_item`, `user_cosmetic` | Tracks XP/level, daily/best streaks, activity logs (`ActionType`), monthly leaderboard ranks, and equipped cosmetic frames (`FRAME`, `TITLE_CARD`, `BADGE`, `CHAT_FLAIR`). |

### Database Commands

```bash
npm run db:generate                                          # Regenerate Prisma Client
npm run db:push                                              # Push schema directly (dev/prototyping)
npm run db:migrate                                           # Create & apply development migration
npx prisma migrate deploy --schema=backend/prisma/schema.prisma # Apply migrations in CI/prod
npx prisma studio --schema=backend/prisma/schema.prisma      # Open visual data browser
```

---

## 12. Authentication & Authorization

1. **Dual Auth Architecture:**
   - **Clerk (`@clerk/nextjs`):** `ClerkProvider` wraps `src/app/layout.tsx`. Social login (Google OAuth via `/auth/sso-callback`) and email verification synchronize authenticated Clerk users into PostgreSQL via `syncClerkUser()` (`backend/lib/auth.ts`) and `POST /api/auth/sync` (linking `clerk_id` or matching existing emails gracefully).
   - **First-Party JWT:** Credential login (`/api/auth/login`) verifies `bcryptjs` hashes, signs a 7-day HS256 JWT (`jose`) with `JWT_SECRET`, and sets an `httpOnly` cookie named `token` (`sameSite: 'strict'` on credential login, `'lax'` on Clerk sync).
2. **Session Resolution (`getAuthenticatedSession`):**
   - Server handlers check `syncClerkUser()` first and fall back to `getTokenFromRequest(request)` (`Authorization: Bearer <token>` header or `token` cookie) verified by `verifyToken()`.
3. **Middleware Protection (`src/proxy.ts`):**
   - Protects `/admin`, `/student`, `/mentor`, `/profile`, and `/onboarding` (redirecting unauthenticated requests to `/auth/login`).
   - Enforces role routing: non-admin users accessing `/admin` redirect to `/`; `STUDENT` users accessing `/mentor` redirect to `/student`; `MENTOR` users accessing `/student` redirect to `/mentor`.
   - Reads `/api/settings/public` (cached 30s in-memory) to enforce global or role-specific `/maintenance` redirects (supporting admin bypass token via `?bypass=<JWT_SECRET>` -> `bypass_maintenance` cookie).
4. **API RBAC Guards (`backend/lib/auth.ts`):**
   - `requireAdminSession`: allows `ADMIN`, `COLLEGE_ADMIN`, `SUPER_ADMIN`.
   - `requireMentorSession`: requires valid session, an existing `mentors` record, and either `MENTOR` with `approved: true` or an admin role.
   - Ownership checks inside `/api/sessions/cancel`, `/api/messages/rooms/[roomId]`, `/api/messages/send`, and `/api/mentors/book` prevent cross-user IDOR access.

---

## 13. AI & RAG Architecture

- **Provider Configuration (`backend/lib/ai-config.ts`):** Uses `@google/generative-ai` (`GeminiProvider`). When `GEMINI_API_KEY` is configured, `AIManager` registers `gemini` and attempts candidate models in order: `gemini-2.5-flash` -> `gemini-2.5-flash-lite` -> `gemini-2.0-flash-exp`. No other AI providers (including ZAI or OpenAI) are active.
- **Document Ingestion (`backend/lib/pdf-processor.ts`):**
  1. Triggered on demand via `POST /api/resources/process` or batch CLI `npm run process-pdfs` (`tsx backend/scripts/process-pdfs.ts`).
  2. Extracts text from PDFs with `pdf-parse`, splits pages on `\f` (falling back to 2,000-character segments), and creates ~500-token sentence chunks (`chunkText`).
  3. Persists rows to PostgreSQL `document_chunks` (`resource_id`, `page_number`, `chunk_index`, `content`, `token_count`) and flags `resources.processed = true`.
- **Retrieval & Generation (`POST /api/ai/rag-chat`):**
  1. Filters processed resource IDs by explicit `resourceIds`, `subject`, or `semester`.
  2. Executes `searchDocumentChunks()` in JavaScript: scores chunks by keyword occurrence counts weighted by the ratio of unique query terms matched (`length > 2`), returning the top `5` chunks. *(Vector embeddings and pgvector similarity search are not currently implemented.)*
  3. Injects matched excerpts + page numbers (`buildContextFromChunks`) into the Gemini system prompt and returns `{ response, sources, usedInternalResources }`.

---

## 14. Development Workflow

### `package.json` Scripts

| Script | Underlying Command | Purpose |
|---|---|---|
| `npm run dev` | `nodemon --exec "npx --node-options='--max-old-space-size=4096' tsx backend/server.ts" --watch backend/server.ts` | Start custom Next.js + Socket.IO dev server |
| `npm run build` | `next build` | Build production Turbopack bundle |
| `npm run start` | `tsx backend/server.ts` | Start production server (HTTP + Socket.IO) |
| `npm run typecheck` | `next typegen && tsc --noEmit` | Generate Next route/image types and run TypeScript check |
| `npm run lint` | `eslint src frontend backend` | Run ESLint across application source trees |
| `npm test` | `vitest run` | Run all Vitest unit, smoke, and SLA tests |
| `npm run test:metrics` | `vitest run tests/metrics` | Run JWT, XP formula, and bcrypt SLA benchmarks |
| `npm run test:coverage` | `vitest run --coverage` | Run tests with V8 coverage reporting |
| `npm run process-pdfs` | `tsx backend/scripts/process-pdfs.ts` | Batch-extract chunks from unprocessed PDFs |
| `npm run db:push` | `prisma db push` | Push Prisma schema to PostgreSQL |
| `npm run db:generate` | `prisma generate` | Generate `@prisma/client` |
| `npm run db:migrate` | `prisma migrate dev` | Run interactive Prisma migrations |
| `npm run db:reset` | `prisma migrate reset` | Reset database and re-apply migrations |

### CI Pipeline & Troubleshooting
- **GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)):** Runs on `push`/`pull_request` (`main`, `master`) and manual dispatch (`Node.js 22`): `npm ci` -> `npx prisma generate --schema=backend/prisma/schema.prisma` -> `npx next typegen` -> `npx tsc --noEmit` -> `npm run lint` -> `npx vitest run --no-file-parallelism` -> `npm run build`.
- **Fresh-checkout `tsc` errors (`TS2307` on `.png`/`.jpg`):** `next-env.d.ts` is gitignored; run `npm run typecheck` (`npx next typegen && npx tsc --noEmit`) rather than bare `tsc --noEmit`.
- **Vitest SLA timing contention:** `tests/metrics/performance.test.ts` and `tests/lib/auth.test.ts` perform `bcrypt` hashing and tight timing loops; run sequentially (`npx vitest run --no-file-parallelism`) on low-CPU environments.
- **Google Fonts during build:** `next build` requires outbound HTTPS access to `fonts.googleapis.com` for `Plus Jakarta Sans` and `JetBrains Mono`.

---

## 15. Deployment

### Supported Targets & Considerations
1. **Custom Node Server (Full Socket.IO + Local File Uploads):**
   - Build via `npm run build` and start via `npm run start` (`tsx backend/server.ts`), exposing port `3000` (HTTP + `/api/socketio`).
   - Requires a persistent filesystem volume if saving uploaded resources under `uploads/resources/` and avatars under `public/uploads/avatars/`.
2. **Serverless / Vercel Deployment (Standard Next.js Build):**
   - Compatible with `npm install` (`postinstall` runs `prisma generate`) and `npm run build` (`@vercel/analytics` included).
   - **Known serverless caveats:**
     - `next.config.ts` currently sets `typescript: { ignoreBuildErrors: true }`; run `npm run typecheck` in CI/locally before deploying.
     - Student avatar uploads automatically fall back to Base64 data URLs in PostgreSQL when `public/uploads/avatars/` is read-only.
     - Study resource PDF uploads write to local `uploads/resources/` and will **not persist across stateless serverless invocations** without configuring external object storage (S3/R2/Vercel Blob — *not yet implemented*).
     - `backend/server.ts` custom Socket.IO server is **not started** in serverless `next start` / Vercel deployments.
   - **Not implemented in repo:** No `Dockerfile`, Terraform/IaC, or automated CD deploy job exists (`.dockerignore` is present at root, without a corresponding `Dockerfile`).

---

## 16. Contribution Guidelines

1. **Branching:** Create topic branches from `main` using descriptive prefixes (`feat/<scope>`, `fix/<scope>`, `docs/<scope>`, `chore/<scope>`).
2. **Commits:** Follow Conventional Commit messages matching repository history (`feat: ...`, `fix: ...`, `refactor: ...`, `docs: ...`, `test: ...`).
3. **Code Standards:**
   - Place client UI code under `frontend/` (`admin/`, `mentors/`, `students/`, `users/`, `components/`, `lib/`) and server/DB/AI modules under `backend/lib/`.
   - Keep `src/app/` focused on Next.js App Router pages, layouts, and API route handlers; validate request payloads with Zod where applicable.
   - Note that `eslint.config.mjs` currently disables several strict lint rules; rely on `npm run typecheck` and clean TypeScript types before opening PRs.
4. **Pull Request Checks:** Ensure all CI steps pass locally before pushing:
   ```bash
   npm run typecheck && npm run lint && npx vitest run --no-file-parallelism && npm run build
   ```

---

## 17. Security

- **Secrets Management:** Never commit `.env` or `.env.local` (both ignored by `.gitignore`); use `.env.example` placeholders only.
- **Session & Password Security:** `JWT_SECRET` is mandatory at runtime (`backend/lib/auth.ts` throws if missing — no hardcoded fallback); passwords use `bcryptjs` (`12` rounds); session cookies use `httpOnly` with `secure` enabled in production.
- **API Authorization & IDOR Prevention:** Admin and mentor endpoints enforce `requireAdminSession` / `requireMentorSession`; booking cancellation and messaging verify participant/owner membership; `/api/auth/login`, `/api/auth/register`, `/api/resources/rate`, and public downloads use in-memory sliding-window rate limiting (`backend/lib/rate-limit.ts`).
- **Known Security Caveat:** In-memory rate limiting resets per server instance/serverless cold start; swap `backend/lib/rate-limit.ts` to Redis/Upstash for distributed production rate limits. ESLint rules are also relaxed in `eslint.config.mjs`.
- **Reporting Vulnerabilities:** Open a private security advisory on the GitHub repository (`lohithk001/LearnWave`) rather than filing a public issue with exploit details.

---

## 18. License & Acknowledgements

- **License:** No `LICENSE` file is currently present in the repository. All rights remain reserved by the repository owner unless a license file is added.
- **Acknowledgements:** Built with [Next.js](https://nextjs.org/), [React](https://react.dev/), [Prisma](https://www.prisma.io/), [Clerk](https://clerk.com/), [Google Gemini](https://ai.google.dev/), [Tailwind CSS](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/), [Lucide](https://lucide.dev/), [Vitest](https://vitest.dev/), and [Socket.IO](https://socket.io/).
