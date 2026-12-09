# API Reference

LearnWave exposes **67** Next.js App Router HTTP endpoints under `src/app/api/` plus a Socket.IO endpoint at `/api/socketio` (when running `backend/server.ts`). No separate OpenAPI/Swagger specification is maintained in the repository.

---

## Authentication Conventions
- **Public:** No token required.
- **Session (`Auth`):** Authenticated via `getAuthenticatedSession` / `authenticateAIRequest` / `verifyToken` using either Clerk session (`syncClerkUser()`) or `token` (`Authorization: Bearer <jwt>` header or `httpOnly` cookie `token`).
- **Bearer Header (`Bearer`):** Route inspects `Authorization: Bearer <token>` header directly.
- **Mentor (`Mentor`):** Guarded by `requireMentorSession` (`MENTOR` with `approved: true` or Admin role).
- **Admin (`Admin`):** Guarded by `requireAdminSession` (`ADMIN`, `COLLEGE_ADMIN`, or `SUPER_ADMIN`).

---

## 1. Health & Public Settings

| Method | Endpoint | Auth | Query / Body | Verified Response |
|---|---|---|---|---|
| `GET` | `/api/health` | Public | — | `{ "message": "Good!" }` |
| `GET` | `/api/settings/public` | Public | — | `{ maintenanceMode, studentMaintenanceMode, mentorMaintenanceMode, adminMaintenanceMode }` |

---

## 2. Authentication & Session Sync (`/api/auth/*`)

| Method | Endpoint | Auth | Rate Limit | Query / Body | Response Summary |
|---|---|---|---|---|---|
| `POST` | `/api/auth/login` | Public | `5/min` per IP+email | `{ email, password, role? }` | Verifies bcrypt hash, checks mentor approval (`403` if pending/rejected), awards `LOGIN` XP & updates streak, sets `httpOnly` cookie `token`, returns `{ message, user, token }`. |
| `POST` | `/api/auth/register` | Public | `5/min` per IP+email | `{ email, password, name, role?, usn?, branch?, semester?, bio?, expertise?, university?, college? }` | Creates `users` + `user_profiles` (plus unapproved `mentors` row if `role: 'MENTOR'`), sets `httpOnly` cookie `token`, returns `200 { message, user, token }`. |
| `POST` | `/api/auth/logout` | Public | — | — | Clears `token` cookie. |
| `GET` | `/api/auth/me` | Auth | — | — | Returns `{ user, token }` with profile, XP/level, equipped title/frame, and mentor status (`401` if unauthenticated). |
| `POST` | `/api/auth/sync` | Clerk | — | `{ name?, university?, college?, branch?, semester?, usn?, expertise?, bio?, requestedRole? }` | Calls `syncClerkUser()`, updates onboarding fields or mentor application, sets `token` cookie, returns `{ user, token }` including `needsOnboarding` and `mentorPending`. |

---

## 3. Student Portal (`/api/student/*`)

| Method | Endpoint | Auth | Purpose & Verified Fields |
|---|---|---|---|
| `GET` | `/api/student/dashboard` | Auth (JWT) | Returns `{ user, stats }`; note `stats` (`studyStreak`, `avgScore`, `completedQuizzes`, `enrolledSubjects`) currently holds `TODO` placeholder numbers. |
| `PUT` | `/api/student/profile` | Auth | Updates `first_name`, `last_name`, `branch`, `semester`, `university`, `college`, `bio`. |
| `POST` | `/api/student/profile/avatar` | Auth | Multipart `FormData` (`file`, max 2MB, `image/*`); saves under `public/uploads/avatars/` and falls back to `data:<mime>;base64,...` in DB on read-only filesystems. |
| `DELETE` | `/api/student/profile/avatar` | Auth | Clears local avatar file (if present) and resets `user_profiles.avatar_url` to `null`. |
| `GET` | `/api/student/profile/frame` | Auth | Syncs `AVATAR_FRAMES` catalog into `cosmetic_item`, auto-unlocks frames up to user level, returns `{ success: true, frames }`. |
| `PATCH` | `/api/student/profile/frame` | Auth | Equips/unequips `{ frameKey }` in `user_cosmetic` after checking unlock eligibility. |
| `PATCH` | `/api/student/profile/title` | Auth | Updates `{ title }` on `user_profiles.equipped_title`. |
| `GET` / `PUT` | `/api/student/settings/notifications` | Auth | Reads or updates `user_settings` (`email_notifications`, `push_notifications`, `announcement_notifications`, `assignment_notifications`, `theme`). |
| `PUT` | `/api/student/settings/password` | Auth | Verifies current password and updates `password_hash`. |
| `DELETE` | `/api/student/account` | Auth | Deletes user in Clerk (if `clerk_id` exists) and deletes Prisma `users` row. |
| `GET` | `/api/student/resources` | Bearer | Filters `resources` by `?semester=`, `?subject=`, `?type=` (limit 50). |
| `POST` | `/api/student/resources` | Bearer | Body `{ semester? }` -> aggregates subject counts (`notes`, `modelPapers`, `previousPapers`). |
| `GET` | `/api/student/announcements` | Bearer | Returns up to `10` active announcements targeting `STUDENT`. |
| `GET` | `/api/student/circulars` | Bearer | Returns up to `20` `resources` with `type: 'CIRCULAR'`. |
| `GET` | `/api/student/community` | Auth | Returns `posts`, `studyGroups`, and `events` for the community feed. |
| `PATCH` | `/api/student/community` | Auth | Body `{ postId }` -> increments `likes` on a `community_posts` row. |
| `POST` | `/api/student/community/post` | Auth | Body `{ title/content, category, tags }` -> creates post and calls `awardXP(userId, 'FORUM_POST')`. |
| `GET` / `POST` / `PATCH` | `/api/student/community/groups` | Auth | Lists `study_groups`, creates a group, or increments `members` on join. |
| `POST` | `/api/student/quiz/submit` | Auth | Body `{ score, subject }` -> calls `awardXP` for `QUIZ_COMPLETED` (+ `QUIZ_SCORE_90` when `score >= 90`). |

---

## 4. AI & RAG (`/api/ai/*`)

| Method | Endpoint | Auth | Request Body | Response Summary |
|---|---|---|---|---|
| `GET` | `/api/ai/providers` | Public | — | `{ providers: ["gemini"], currentProvider: "gemini", timestamp }` |
| `POST` | `/api/ai/chat` | Auth | `{ messages: Array<{role, content}>, feature?, subject?, semester? }` | `{ response, feature }` (`503` if `GEMINI_API_KEY` unset; `429` on Gemini quota error). |
| `POST` | `/api/ai/rag-chat` | Auth | `{ question | message, useInternalResources?, resourceIds?, subject?, semester? }` | `{ response, sources: [{ id, resourceId, resourceTitle, fileName, fileUrl, pageNumber, preview, fullContent, relevanceScore }], usedInternalResources }` |
| `POST` | `/api/ai/summarize` | Auth | `{ text, length?, subject? }` | `{ response }` (`summarizeNotes`). |
| `POST` | `/api/ai/explain` | Auth | `{ problem, type?, subject? }` | `{ response }` (`explainConcept`). |
| `POST` | `/api/ai/generate-quiz` | Auth | `{ topic, difficulty?, questionCount?, subject? }` | `{ questions: [{ question, options, correctAnswer, explanation }] }` |
| `POST` | `/api/ai/assignment-help` | Auth | `{ topic, type?, subject? }` | `{ response }` |

---

## 5. Resources, Uploads & Announcements

| Method | Endpoint | Auth | Rate Limit | Purpose |
|---|---|---|---|---|
| `GET` | `/api/resources` | Auth | — | List/filter study resources for signed-in users. |
| `GET` | `/api/resources/public` | Public | — | List approved public non-library resources (`branch`, `semester`, `type`, `scheme`, `search`). |
| `POST` | `/api/resources/process` | Bearer | — | Body `{ resourceId }` -> reads PDF from `uploads/resources/`, runs `processPDFForRAG()`, populates `document_chunks`. |
| `POST` | `/api/resources/rate` | Auth | `10/min` per user | Body `{ resourceId, voteType: 'upvote' \| 'downvote' }` -> increments vote count. |
| `GET` | `/api/uploads` | Auth or Public* | `20/hr` per IP (public) | Streams file for `?id=<resourceId>` (`?preview=true` sets `inline` disposition without incrementing `downloadCount`). *Unauthenticated requests allowed only if `is_public && is_approved`. |
| `GET` | `/api/uploads/resources/[...path]` | Public | — | Serves raw uploaded files from `uploads/resources/`. |
| `GET` | `/api/announcements` | Auth | — | Role-filtered active announcements feed. |

---

## 6. Gamification & Leaderboards (`/api/gamification/*` & `/api/community/*`)

| Method | Endpoint | Auth | Purpose & Query Params |
|---|---|---|---|
| `GET` | `/api/gamification/progress` | Auth | `{ progress: { xp, level, totalXpEarned, nextLevelXp, levelProgress }, streak: { current, best }, achievementsCount, equippedAvatar, rank }` |
| `GET` | `/api/gamification/leaderboard` | Optional Auth | Query `?type=global\|monthly\|branch`, `?branch=`, `?semester=`, `?search=` -> returns ranked `LeaderboardEntryDTO[]`. |
| `GET` | `/api/gamification/achievements` | Auth | All `achievement` records joined with user's `user_achievement` unlock timestamps. |
| `GET` / `POST` | `/api/gamification/avatars` | Auth | Lists available avatars + unlock states or equips an unlocked avatar. |
| `GET` | `/api/gamification/missions` | Auth | Active `mission` rows merged with `user_mission` progress (`currentValue`, `isCompleted`). |
| `GET` | `/api/community/college-rankings` | Auth | Aggregates XP across users grouped by college. |

---

## 7. Mentorship, Sessions & Messaging

| Method | Endpoint | Auth | Purpose & Verified Logic |
|---|---|---|---|
| `GET` | `/api/mentors` | Public | Returns approved mentors (`?subject=`, `?expertise=`, `?search=`) with active `mentor_sessions` tracks and `equippedFrame`. |
| `GET` / `POST` | `/api/mentors/book` | Auth | Lists bookings scoped to user or Zod-validated booking creation (`mentorId` as mentor's `user_id`, `date`, `time`, `duration`, `amount`, `status`), generating `meeting_link` and creating a `SESSION` chat room. |
| `GET` | `/api/sessions` | Auth | Lists user's student or mentor bookings. |
| `POST` | `/api/sessions/book` | Auth | Books a slot by `mentors.id` (`mentorId`, `scheduledAt`, `durationMinutes`, `mentorSessionId?`) and creates/reuses `SESSION` chat room. |
| `POST` | `/api/sessions/cancel` | Auth | Cancels `PENDING` or `CONFIRMED` booking (`{ sessionId }`); enforces caller is student owner, mentor owner, or `ADMIN` (`403` otherwise). |
| `POST` | `/api/messages/init` | Auth | Body `{ targetUserId }` -> finds or creates 1:1 `SESSION` room in `chat_rooms`. |
| `GET` | `/api/messages/rooms` | Auth | Lists active rooms containing caller in `participant_ids`. |
| `GET` | `/api/messages/rooms/[roomId]` | Auth | Returns room messages ordered chronologically (`403` if caller not in `participant_ids`). |
| `POST` | `/api/messages/send` | Auth | Body `{ roomId, content, type? }` -> inserts `chat_messages` row after participant verification. |

---

## 8. Mentor Portal (`/api/mentor/*`)

All `/api/mentor/*` endpoints enforce `requireMentorSession`:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/mentor/dashboard` | Earnings, student count, rating, total sessions, booking trends, and activity heatmap series. |
| `GET` | `/api/mentor/students` | Distinct students with bookings under the authenticated mentor. |
| `GET` / `PATCH` | `/api/mentor/sessions` | Lists mentor's bookings or updates `status` (`CONFIRMED`, `COMPLETED`, `CANCELLED`, etc.) / `meetingLink`. |
| `GET` | `/api/mentor/earnings` | Total/monthly payout summary and completed booking ledger. |
| `GET` / `POST` / `DELETE` | `/api/mentor/resources` | Lists, uploads (`multipart/form-data` -> `uploads/resources/`), or deletes mentor-owned resources. |
| `GET` / `PUT` | `/api/mentor/profile` | Reads or updates mentor bio, `expertise_areas`, `hourly_rate`, and `resume_url`. |
| `GET` / `PUT` | `/api/mentor/settings` | Reads or updates `is_available` and notification settings. |

---

## 9. Admin Portal (`/api/admin/*`)

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/admin/analytics` | Admin | Aggregate user counts by role, mentor approvals, session statistics, and platform revenue metrics. |
| `GET` / `DELETE` | `/api/admin/users` | Admin | Paginated/searchable user list (`?search=`, `?role=`, `?page=`) and user deletion (`?id=`). |
| `GET` | `/api/admin/mentors` | Admin | Lists mentor records + auto-syncs `MENTOR` users missing a `mentors` row (`?status=pending\|approved\|rejected\|ALL`, `?search=`, `?branch=`). |
| `POST` | `/api/admin/mentors/approve` | Admin | Body `{ mentorId, action: 'approve' \| 'reject' }` -> transactionally updates `mentors.approved`, `users.role` (`MENTOR` or `STUDENT` unless admin), and inserts `notification`. |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/admin/resources` | Admin | Lists all resources, uploads admin resources (`is_approved: true`), approves/publishes mentor submissions, or deletes resources. |
| `POST` | `/api/admin/resources/[id]/download` | Auth | Increments `resources.downloadCount` for `STUDENT`, `MENTOR`, or `ADMIN`. |
| `GET` / `PATCH` | `/api/admin/sessions` | Admin | Lists platform bookings or updates `{ sessionId, status, meetingLink }`. |
| `GET` / `POST` / `DELETE` | `/api/admin/announcements` | Admin | Lists, creates (`title`, `content`, `type`, `priority`, target filters), or deletes announcements. |
| `GET` / `PUT` | `/api/admin/settings` | Admin | Reads or updates global `platform_settings` (`maintenance_mode`, role maintenance flags, and feature toggles). |

---

## 10. Real-Time Socket.IO Events (`/api/socketio`)

Hosted by `backend/server.ts` via `backend/lib/socket.ts`:
- **Client -> Server:**
  - `join-user` `(userId: string)` -> joins `user-${userId}`
  - `join-resources` `()` -> joins `resources`
  - `message` `({ text, senderId })` -> emits echo `message`
- **Server -> Client:**
  - `message` -> `{ text, senderId: 'system', timestamp }`
  - `resource-updated` -> `{ type: 'upload' \| 'delete' \| 'update', resource, timestamp }`
  - `resource-uploaded` -> `{ resource }`
  - `resource-deleted` -> `{ resourceId }`
