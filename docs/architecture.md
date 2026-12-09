# System Architecture

LearnWave is built as a single-package monolithic full-stack TypeScript application on **Next.js 16.2.4 (App Router + Turbopack)**, **React 19**, **Prisma ORM 6**, **PostgreSQL**, **Clerk**, **Google Gemini AI**, and **Socket.IO**.

---

## 1. Architectural Layers & Module Boundaries

TypeScript path aliases in `tsconfig.json` and `vitest.config.ts` enforce clean separation across the three core source roots:

| Alias | Directory | Responsibility |
|---|---|---|
| `@/*` | `src/*` | Next.js App Router entrypoints (`src/app/**`), route handlers (`src/app/api/**`), global icons/metadata, and request proxy (`src/proxy.ts`). |
| `@/frontend/*` | `frontend/*` | Client React UI components (`admin/`, `mentors/`, `students/`, `users/`, `components/`), contexts (`AuthContext`, `UIContext`), hooks, Tailwind v4 styling (`frontend/styles/globals.css`), static assets, and client helpers (`frontend/lib/`). |
| `@/backend/*` | `backend/*` | Server-only engines (`backend/lib/`), canonical Prisma schema and migrations (`backend/prisma/`), custom HTTP + Socket.IO server (`backend/server.ts`), and operational scripts (`backend/scripts/`). |

---

## 2. System Topology

```mermaid
flowchart TB
  subgraph Client["Browser Client (React 19)"]
    UI["Pages & Feature Views (frontend/)"]
    AuthCtx["AuthContext (Clerk + JWT sync)"]
    UICtx["UIContext (Sidebar / Bottom Dock preference)"]
  end

  subgraph Edge["Edge / Proxy Layer"]
    Proxy["src/proxy.ts (clerkMiddleware + verifyToken + maintenance checks)"]
  end

  subgraph Server["Node Runtime (backend/server.ts)"]
    NextHTTP["Next.js App Router (47 pages, 67 API routes)"]
    SocketIO["Socket.IO Server (/api/socketio)"]
  end

  subgraph Services["Domain & Data Engines (backend/lib/)"]
    AuthLib["auth.ts (JWT, bcrypt, Clerk sync, RBAC)"]
    AILib["ai-config.ts + ai-route-utils.ts (GeminiProvider)"]
    RAGLib["pdf-processor.ts (pdf-parse + chunk retrieval)"]
    GamLib["xp-engine.ts + streak-engine.ts"]
    RateLib["rate-limit.ts (In-memory sliding window)"]
    DBLib["db.ts (Prisma singleton + model aliases)"]
  end

  subgraph Infra["External Services & Storage"]
    PG[("PostgreSQL (34 models)")]
    Clerk["Clerk Identity Cloud"]
    Gemini["Google Gemini API"]
    FS[("Local Disk (uploads/resources, public/uploads/avatars)")]
  end

  UI --> AuthCtx
  UI --> UICtx
  UI -->|HTTPS / REST / Polling| Proxy
  UI -. OAuth / SSO .-> Clerk
  Proxy --> NextHTTP
  NextHTTP --> Server
  Server --- SocketIO
  NextHTTP --> AuthLib
  NextHTTP --> AILib
  NextHTTP --> RAGLib
  NextHTTP --> GamLib
  NextHTTP --> RateLib
  AuthLib --> DBLib
  AuthLib -. Server Session Check .-> Clerk
  AILib --> Gemini
  RAGLib --> DBLib
  GamLib --> DBLib
  DBLib --> PG
  NextHTTP --> FS
```

---

## 3. Custom HTTP + Socket.IO Server (`backend/server.ts`)

Both `npm run dev` and `npm run start` run `backend/server.ts` via `tsx`:
1. Initializes `next({ dev, dir: process.cwd(), conf: dev ? undefined : { distDir: './.next' } })` on `http://127.0.0.1:3000`.
2. Creates a raw Node `http.Server` that skips `/api/socketio` requests for Next.js and delegates all other HTTP routes to `nextApp.getRequestHandler()`.
3. Mounts a Socket.IO `Server` on `path: '/api/socketio'` (permissive CORS `*`, stores instance on `global.io`) and registers handlers via `setupSocket(io)` from `backend/lib/socket.ts`.

### Socket.IO Behavior (`backend/lib/socket.ts`)
- **`setupSocket(io)`**:
  - `connection`: Emits `{ text: 'Welcome to WebSocket Server!', senderId: 'system', timestamp }` on initial socket connect.
  - `join-user(userId)`: Joins socket to `user-${userId}` room.
  - `join-resources`: Joins socket to `'resources'` broadcast room.
  - `message(msg)`: Echoes `Echo: ${msg.text}` back to the emitting socket.
- **`emitResourceUpdate(io, eventType, resource)`**: Broadcasts `'resource-updated'`, `'resource-uploaded'`, or `'resource-deleted'` events to clients in the `'resources'` room.

> **Important Transport Distinction:** Active chat interfaces (`StudentMessages`, `MentorMessages`, `MentorProfileDrawer`), announcement feeds (`useRealtimeUpdates`), and notification bells (`NotificationBell`) currently retrieve live updates via **HTTP REST polling** against `/api/*` endpoints rather than subscribing to Socket.IO. `frontend/hooks/useRealtimeResources.ts` contains the `socket.io-client` consumer for `/api/socketio` resource events and is preserved in the repo for future UI wiring.

---

## 4. Complete Codebase Module & Function Reference

### Backend Core Libraries (`backend/lib/`)

| File | Exported Symbols | Purpose |
|---|---|---|
| `backend/lib/db.ts` | `db` | Singleton `PrismaClient` stored on `globalThis.prisma` outside production; logs queries in `development`, errors in `production`; attaches convenience aliases (`db.user`, `db.userProfile`, `db.mentorProfile`, `db.userSettings`) pointing to plural Prisma delegates. |
| `backend/lib/auth.ts` | `JWTPayload`, `isAdminRole`, `hashPassword`, `verifyPassword`, `generateToken`, `verifyToken`, `getTokenFromRequest`, `syncClerkUser`, `getAuthenticatedSession`, `requireAdminSession`, `requireMentorSession` | Credential hashing (`bcryptjs`, cost 12), HS256 JWT signing/verification (`jose` + mandatory `JWT_SECRET`), Clerk-to-Prisma user lookup/creation, and role guards. |
| `backend/lib/ai-config.ts` | `AIProvider`, `GeminiProvider`, `AIManager`, `aiManager`, `generateChatResponse`, `generateQuizQuestions`, `summarizeNotes`, `explainConcept` | Google Gemini integration (`gemini-2.5-flash` -> `gemini-2.5-flash-lite` -> `gemini-2.0-flash-exp` candidate fallback) and VTU-specific prompt builders. |
| `backend/lib/ai-route-utils.ts` | `authenticateAIRequest`, `generateAIResponse`, `AIConfigurationError`, `buildAIErrorResponse`, `parseQuizQuestionsJson` | Shared auth check, AI configuration (`503`) / quota (`429`) error mapping, and fenced-JSON parser for quiz responses. |
| `backend/lib/pdf-processor.ts` | `extractPDFText`, `extractPDFWithPages`, `chunkText`, `estimateTokens`, `processPDFForRAG`, `searchDocumentChunks`, `buildContextFromChunks` | `pdf-parse` text extraction, sentence chunking (~500 tokens), `document_chunks` persistence, and keyword-weighted retrieval. |
| `backend/lib/xp-engine.ts` | `awardXP` | Daily-cap check via `user_activity_log`, `user_progress` upsert, level-up check, notification dispatch, and milestone frame/title grants via `LEVEL_REWARDS`. (`checkAchievementUnlocks` is currently a `TODO` placeholder.) |
| `backend/lib/streak-engine.ts` | `updateStreak` | Daily login streak tracking (`current_streak`, `best_streak`, `last_login_date`). (`streak_freezes` check marked `TODO`.) |
| `backend/lib/rate-limit.ts` | `isRateLimited` | In-memory `Map<string, RateLimitRecord>` sliding-window rate limiter (`limit = 5`, `windowMs = 60_000` defaults). |
| `backend/lib/socket.ts` | `setupSocket`, `emitResourceUpdate` | Socket.IO connection handlers and resource room broadcast helper. |
| `backend/lib/logger.ts` | `logger` | Console wrapper suppressing `debug` and `info` logs when `NODE_ENV === 'production'`. |

### Frontend Shared Libraries, Contexts & Hooks (`frontend/`)

| File | Exported Symbols | Purpose |
|---|---|---|
| `frontend/contexts/AuthContext.tsx` | `AuthProvider`, `useAuth` | Synchronizes Clerk `useUser()` session via `POST /api/auth/sync` and `GET /api/auth/me`, clears any legacy `localStorage.getItem('token')`, and provides `{ user, token, loading, login, updateUser, logout, isAuthenticated }`. |
| `frontend/contexts/UIContext.tsx` | `UIProvider`, `useUI` | Persists navigation layout preference (`'side'` vs `'bottom'` in `localStorage['learnwave-nav-type']`) and sidebar expansion state (`isSideExpanded`). |
| `frontend/hooks/useRealtimeUpdates.ts` | `useRealtimeUpdates` | Generic polling hook (`interval = 30_000` default) used by `/student/announcements`. |
| `frontend/hooks/useRealtimeResources.ts` | `useRealtimeResources` | Socket.IO client hook connecting to `/api/socketio` and listening for `resource-uploaded` / `resource-deleted` (currently not mounted by active pages). |
| `frontend/hooks/use-toast.ts` | `reducer`, `ToastProps`, `ToastActionElement`, `toast`, `useToast` | Toast queue state hook (`sonner` is used for UI toast rendering in `src/app/layout.tsx`). |
| `frontend/hooks/use-mobile.ts` | `useIsMobile` | Responsive `< 768px` breakpoint media-query hook. |
| `frontend/lib/xp-config.ts` | `XP_RULES`, `ActionType`, `MAX_LEVEL`, `calculateLevel`, `xpForLevel` | Shared client/server XP reward table and level math (`floor(sqrt(xp / 100)) + 1`, `MAX_LEVEL = 50`). |
| `frontend/lib/level-rewards.ts` | `LevelReward`, `LEVEL_REWARDS`, `rewardsForLevel`, `currentTitleForLevel` | Milestone titles (`Newcomer` through `LearnWave Legend`) and ring frame unlocks at levels `5, 10, 20, 30, 40, 50`. |
| `frontend/lib/avatar-frames.ts` | `AvatarFrameCategory`, `FrameDbRarity`, `AvatarFrameSpec`, `AVATAR_FRAMES`, `ILLUSTRATED_AVATAR_FRAMES`, `RING_AVATAR_FRAMES`, `getAvatarFrameSpec` | Catalog of `5` collector PNG frames (`/frames/*.png`) and `6` milestone ring frames (`bronze-frame` to `legendary-frame`). |
| `frontend/lib/gamification-client.ts` | `showXPToast`, `showLevelUpToast`, `showAchievementToast` | Styled `sonner` toast helpers for XP, level-up, and achievement events. |
| `frontend/lib/vtu-colleges.ts` | `VTU_COLLEGES`, `VTU_BRANCHES` | Curated directory of `73` VTU colleges and `6` primary engineering branches for registration/onboarding. |
| `frontend/lib/vtu-scheme-2025.ts` | `VTU_SCHEME_2025`, `getSubjectsForSemester` | Semester 1–8 cycle, core subjects, labs, and non-core VTU 2025 curriculum data. |
| `frontend/lib/utils.ts` | `cn` | `clsx` + `tailwind-merge` class utility. |
| `frontend/admin/lib/admin-fetch.ts` | `buildAdminHeaders` | Builds Bearer + JSON headers when an admin JWT token string is present. |
| `frontend/users/components/auth/clerk-errors.ts` | `extractClerkError`, `isSessionExistsError`, `runWithFreshClerkSession` | Normalizes Clerk SDK error shapes and clears stale sessions before sign-in/sign-up attempts. |
| `frontend/users/components/auth/post-login-handoff.ts` | `SyncedUserPayload`, `SyncResolution`, `resolvePostLoginDestination` | Calls `POST /api/auth/sync` with retry backoff and routes users cleanly to `/admin`, `/mentor/dashboard`, `/auth/mentor-success`, `/onboarding`, or `/student`. |
| `frontend/students/components/ai/types.ts` | `WorkspaceMode`, `TutorFeature`, `RagSource`, `ChatMessage`, `ChatSession`, `QuizQuestion`, `AIRequestOptions`, `postAIJson`, `downloadMarkdownFile` | Shared AI assistant types, JSON POST wrapper (`credentials: 'include'` + Bearer fallback), and `.md` download helper. |

---

## 5. Complete Directory Tree (`322` Files)

```text
LearnWave-main/
├── .github/workflows/ci.yml        # GitHub Actions CI workflow
├── backend/
│   ├── lib/                        # 10 server libraries (AI, auth, DB, PDF RAG, XP, streak, socket, rate limit, logger)
│   ├── prisma/                     # Schema + 2 historical migrations
│   ├── scripts/                    # Admin/test user creation, seeders, PDF batch script, debug tools (17 files)
│   └── server.ts                   # Next.js + Socket.IO server entry point
├── docs/                           # Technical documentation suite
├── frontend/
│   ├── admin/                      # AdminPageShell + 8 admin views + admin-fetch
│   ├── assets/logo.png             # Brand mark asset
│   ├── components/
│   │   ├── landing/                # 10 landing page section components
│   │   ├── layout/                 # DashboardLayout, FloatingDock, Sidebar, WorkspaceTopBar, DockIcons, WorkspacePrimitives
│   │   └── ui/                     # FramedAvatar + 46 shadcn/Radix UI primitives
│   ├── contexts/                   # AuthContext, UIContext
│   ├── hooks/                      # useRealtimeUpdates, useRealtimeResources, use-toast, use-mobile
│   ├── lib/                        # 7 shared client utilities & VTU datasets
│   ├── mentors/                    # MentorPageShell + 8 mentor portal views
│   ├── students/                   # 17 top-level student modules + ai/ (4) + mentors/ (3)
│   ├── styles/globals.css          # Active Tailwind v4 theme tokens & utility classes
│   └── users/                      # Auth forms, PortalHandoff, OnboardingFlow, auth-illustration.jpg
├── prisma/                         # Root Prisma schema copy & migrations (synced with backend/prisma)
├── public/
│   ├── frames/                     # 5 transparent PNG collector avatar frames
│   ├── logo.png
│   ├── robots.txt
│   └── uploads/avatars/            # Local avatar upload storage directory
├── src/
│   ├── app/                        # 47 App Router pages + 67 API route handlers + layout.tsx + icons
│   └── proxy.ts                    # Edge/request middleware proxy
├── tests/
│   ├── api/smoke.test.ts           # 7 mocked API smoke & IDOR tests
│   ├── lib/auth.test.ts            # 4 bcrypt & JWT unit tests
│   └── metrics/performance.test.ts # 3 JWT, XP formula, and bcrypt latency SLA tests
├── .dockerignore
├── .env.example
├── .gitignore
├── .hintrc
├── .npmrc
├── README.md
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── skills-lock.json
├── tailwind.config.ts              # Legacy Tailwind v3 config retained alongside Tailwind v4 CSS setup
├── tsconfig.json
└── vitest.config.ts
```
