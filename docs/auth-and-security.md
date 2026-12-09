# Authentication, RBAC & Security

LearnWave combines **Clerk** (OAuth / social & passwordless identity flows) with **first-party HS256 JWTs (`jose`)** stored in `httpOnly` cookies (`token`), backed by PostgreSQL user records and multi-layer route guards.

---

## 1. Authentication Flow Overview

```mermaid
sequenceDiagram
  autonumber
  participant Browser
  participant Clerk as Clerk Cloud
  participant LoginAPI as /api/auth/login or /sync
  participant AuthLib as backend/lib/auth.ts
  participant DB as PostgreSQL

  alt Credential Login (Email + Password)
    Browser->>LoginAPI: POST /api/auth/login (email, password, role)
    LoginAPI->>AuthLib: verifyPassword() with bcryptjs
    LoginAPI->>DB: Award LOGIN XP + updateStreak()
    LoginAPI->>AuthLib: generateToken({ userId, email, role, name })
    LoginAPI-->>Browser: Set httpOnly cookie "token" (Strict, 7d) + JSON token
  else Clerk OAuth / Sign-Up Sync
    Browser->>Clerk: Google OAuth -> /auth/sso-callback -> /auth/post-login
    Browser->>LoginAPI: POST /api/auth/sync
    LoginAPI->>AuthLib: syncClerkUser() via auth() + currentUser()
    AuthLib->>DB: Match clerk_id or email; JIT-create STUDENT + profile + progress
    LoginAPI->>AuthLib: generateToken(...)
    LoginAPI-->>Browser: Set httpOnly cookie "token" (Lax, 7d) + needsOnboarding/mentorPending flags
  end
```

### Key Details (`backend/lib/auth.ts` & `frontend/contexts/AuthContext.tsx`)
- **Mandatory Secret Validation:** `getSecretKey()` reads `process.env.JWT_SECRET` and throws immediately if undefined — no default fallback secret exists.
- **No `localStorage` JWT Persistence:** `AuthContext.tsx` synchronously purges any legacy `localStorage.getItem('token')` on mount. Sessions rely on the `httpOnly` cookie (`token`), with an in-memory `token` state populated by `GET /api/auth/me` or `POST /api/auth/sync` for optional `Authorization: Bearer <token>` headers.
- **`syncClerkUser()` Graceful DB Fallback:** Queries `users` by `{ OR: [{ clerk_id }, { email }] }` and catches missing-column errors if older databases haven't pushed `clerk_id` yet, seamlessly falling back to email lookup and auto-linking `clerk_id` on match.
- **Token Resolution (`getTokenFromRequest`):** Checks `Authorization: Bearer <token>` first (explicitly ignoring `'null'` and `'undefined'` literal strings), then falls back to the `token` cookie.
- **Unified Session Lookup (`getAuthenticatedSession`):** Attempts `syncClerkUser()` first so active Clerk sessions work transparently across server APIs even before a separate `/api/auth/me` call, then falls back to `getTokenFromRequest` + `verifyToken`.

---

## 2. Role-Based Access Control (RBAC)

Defined via `enum UserRole` in `backend/prisma/schema.prisma`:
- `STUDENT`
- `MENTOR`
- `ADMIN`
- `COLLEGE_ADMIN`
- `SUPER_ADMIN`

### Guard Functions (`backend/lib/auth.ts`)
| Helper | Rule | HTTP Error Responses |
|---|---|---|
| `isAdminRole(role)` | Returns `true` for `ADMIN`, `COLLEGE_ADMIN`, `SUPER_ADMIN`. | — |
| `requireAdminSession(request)` | Resolves `getAuthenticatedSession(request)` and checks `isAdminRole(session.role)`. | `401 Unauthorized` / `403 Forbidden` |
| `requireMentorSession(request)` | Resolves `getAuthenticatedSession(request)`, queries `mentors` by `user_id`, and allows `isAdminRole` or `MENTOR` with `approved: true`. | `401 Unauthorized` / `404 Mentor not found` / `403 Forbidden` |
| `authenticateAIRequest(request)` (`ai-route-utils.ts`) | Validates `getTokenFromRequest` + `verifyToken`. | `401 Unauthorized` |

### Endpoint Authorization Pattern & IDOR Safeguards
- **Admin Endpoints (`/api/admin/*`):** All management endpoints (`analytics`, `users`, `mentors`, `mentors/approve`, `resources`, `sessions`, `announcements`, `settings`) enforce `requireAdminSession`, except `/api/admin/resources/[id]/download`, which allows authenticated `STUDENT`, `MENTOR`, and `ADMIN` downloads.
- **Mentor Endpoints (`/api/mentor/*`):** All `7` portal endpoints (`dashboard`, `students`, `sessions`, `earnings`, `resources`, `profile`, `settings`) enforce `requireMentorSession`.
- **Resource & Ownership Isolation:**
  - `/api/sessions/cancel` verifies caller is `session.student_id`, `session.mentors.user_id`, or `ADMIN` (`403` otherwise).
  - `/api/messages/rooms/[roomId]` and `/api/messages/send` verify `room.participant_ids.includes(userId)` (`403` otherwise).
  - `/api/mentors/book` prevents booking for another `studentId` unless caller is `ADMIN`.

---

## 3. Request Proxy & Middleware (`src/proxy.ts`)

`src/proxy.ts` wraps Next.js request handling inside `clerkMiddleware`:
1. **Static & API Bypass:** Immediately passes `/_next`, `/api`, and static asset extensions (`.png`, `.jpg`, `.jpeg`, `.gif`, `.svg`, `.ico`) so APIs return JSON error codes instead of HTML redirects.
2. **Maintenance Mode Enforcement:** Fetches `/api/settings/public` with a **30-second in-memory cache** (`CACHE_TTL_MS = 30000`) to evaluate:
   - `maintenanceMode` (redirects all non-admins to `/maintenance`)
   - `studentMaintenanceMode` (redirects `/student/*` non-admins)
   - `mentorMaintenanceMode` (redirects `/mentor/*` non-admins)
   - `adminMaintenanceMode` (redirects `/admin/*` unless bypassed with `?bypass=<JWT_SECRET>` -> 1-hour `bypass_maintenance=true` cookie)
3. **Portal Authentication & Role Redirects:**
   - Unauthenticated requests to `/admin`, `/student`, `/mentor`, `/profile`, or `/onboarding` redirect to `/auth/login`.
   - When a valid JWT cookie `token` is decoded:
     - Non-admin visiting `/admin` -> redirected to `/`
     - `STUDENT` visiting `/mentor` -> redirected to `/student`
     - `MENTOR` visiting `/student` -> redirected to `/mentor`

---

## 4. Security Controls & Known Caveats

| Area | Implemented Control | Known Caveat / Recommendation |
|---|---|---|
| **Password Storage** | `bcryptjs` with `12` salt rounds (`hashPassword`). | Legacy seeded test scripts use cost `10` for local fixture speed. |
| **Rate Limiting** | `isRateLimited()` sliding window (`backend/lib/rate-limit.ts`) protects `/api/auth/login` (5/min per IP+email), `/api/auth/register` (5/min), `/api/resources/rate` (10/min per user), and public `/api/uploads` (20/hr per IP). | Stored in an in-memory `Map` — resets per cold start/instance; replace with Redis/Upstash for multi-instance production throttling. |
| **CSRF / Cookie Flags** | `httpOnly: true`, `secure` when `NODE_ENV === 'production'`, `sameSite: 'strict'` on credential login (`'lax'` on OAuth sync). | Ensure `NODE_ENV=production` behind HTTPS in production. |
| **Bearer Auth Endpoints** | `/api/student/resources`, `/api/student/announcements`, `/api/student/circulars`, and `/api/resources/process` explicitly read `Authorization: Bearer <token>`. | Note: `/api/student/resources`, `announcements`, and `circulars` check Bearer prefix presence without calling `verifyToken`; consider upgrading them to `getAuthenticatedSession` for consistency. |
| **Linting Rules** | ESLint runs in CI (`npm run lint`). | `eslint.config.mjs` currently sets most `@typescript-eslint/*` and React rules to `"off"`; rely on `npm run typecheck` for strict TS feedback. |
