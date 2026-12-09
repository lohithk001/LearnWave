# Database Schema & Operational Scripts

LearnWave uses **PostgreSQL** via **Prisma ORM (`6.17.1` / `^6.11.1`)**. The canonical schema path configured in `package.json#prisma.schema` is `backend/prisma/schema.prisma`, with an identically synced copy maintained at root `prisma/schema.prisma`.

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
  users ||--o| user_profiles : has
  users ||--o| user_settings : has
  users ||--o| mentors : applies_as
  users ||--o| user_progress : tracks
  users ||--o| user_streak : tracks
  users ||--o{ bookings : books
  users ||--o{ resources : uploads
  users ||--o{ chat_messages : sends
  users ||--o{ community_posts : authors
  users ||--o{ user_cosmetic : unlocks
  mentors ||--o{ mentor_sessions : defines
  mentors ||--o{ bookings : fulfills
  mentor_sessions ||--o{ bookings : schedules
  bookings ||--o| payments : linked_payment
  resources ||--o{ document_chunks : indexed_chunks
  cosmetic_item ||--o{ user_cosmetic : awarded_to
  chat_rooms ||--o{ chat_messages : contains
```

---

## 2. Prisma Models (`34` Models)

### Core Identity & Platform Config
- **`users`**: `id` (`cuid`), `clerk_id` (`unique?`), `email` (`unique`), `usn` (`unique?`), `password_hash?`, `role` (`UserRole`, default `STUDENT`), `email_verified`, `is_active`, `last_login`, timestamps.
- **`user_profiles`**: `user_id` (`unique`), `first_name`, `last_name`, `phone?`, `branch?`, `year?`, `semester?`, `university?`, `college?`, `avatar_url?`, `bio?`, `voice_enabled` (`true`), `equipped_title?`.
- **`user_settings`**: `user_id` (`unique`), `email_notifications`, `push_notifications`, `announcement_notifications`, `assignment_notifications`, `theme` (`"light"`).
- **`platform_settings`**: singleton `id = "global"`, `platform_name`, `platform_description`, `maintenance_mode`, `student_maintenance_mode`, `mentor_maintenance_mode`, `admin_maintenance_mode`, `ai_assistant_enabled`, `forum_enabled`, `resources_enabled`, `mentorship_enabled`, `announcements_enabled`.

### Mentorship, Sessions & Payments
- **`mentors`**: `user_id` (`unique`), `approved`, `approved_at?`, `approval_notes?`, `rating` (`Decimal(3,2)`), `total_sessions`, `total_earnings` (`Decimal(10,2)`), `resume_url?`, `expertise_areas` (`String[]`), `hourly_rate` (`Decimal(6,2)`), `is_available`.
- **`mentor_sessions`**: `mentor_id`, `title`, `description`, `duration_minutes`, `price` (`Decimal(6,2)`), `session_type` (`SessionType`), `max_participants`, `tags` (`String[]`), `is_active`.
- **`bookings`**: `student_id`, `mentor_id`, `mentor_session_id`, `scheduled_at`, `duration_minutes`, `price`, `status` (`BookingStatus`), `payment_id?` (`unique`), `meeting_link?`, `cancel_reason?`.
- **`payments`**: `user_id`, `booking_id?` (`unique`), `amount` (`Decimal(10,2)`), `currency` (`"INR"`), `status` (`PaymentStatus`), `payment_method` (`PaymentMethod`), `razorpay_order_id?`, `razorpay_payment_id?`, `refund_id?`.

### Resources, AI & Academic Records
- **`resources`**: `title`, `description?`, `uploaded_by`, `fileName`, `fileSize`, `fileUrl`, `semester`, `subject`, `type`, `unit?`, `processed`, `branch?`, `downloadCount`, `upvotes`, `downvotes`, `is_model_paper`, `module_number?`, `scheme?`, `is_approved`, `is_public`, `is_library`.
- **`document_chunks`**: `resource_id`, `page_number`, `chunk_index`, `content`, `token_count` — indexed on `[resource_id]` and `[resource_id, page_number]`.
- **`notes`**: `title`, `description`, `subject`, `branch?`, `semester?`, `unit?`, `file_url`, `file_size` (`BigInt`), `file_type`, `uploaded_by`, `is_public`, `download_count`.
- **`ai_chat_history`**: `user_id`, `session_id`, `messages` (`Json`), `context?`, `tokens_used`.
- **`results_snapshots`**: `student_id`, `usn`, `semester`, `data` (`Json`), `source` (`ResultsSource`), `scraped_at?`.

### Messaging, Notices & Community
- **`chat_rooms`**: `name`, `type` (`RoomType`), `branch?`, `year?`, `session_id?`, `is_active`, `participant_ids` (`String[]`), `created_by`.
- **`chat_messages`**: `room_id`, `sender_id`, `content`, `message_type` (`MessageType`), `attachment_url?`, `is_edited`, `edited_at?`.
- **`announcements`**: `title`, `content`, `target_branches` (`String[]`), `target_years` (`Int[]`), `target_roles` (`UserRole[]`), `is_active`, `priority` (`Priority`), `attachment_url?`, `created_by`, `expires_at?`.
- **`notification`**: `user_id`, `message`, `type`, `is_read`.
- **`community_posts`**: `content`, `author_id`, `role`, `avatar?`, `likes`, `comments`, `tags` (`String[]`).
- **`study_groups`**: `subject`, `semester`, `members`, `description`.
- **`community_events`**: `title`, `type`, `college`, `rsvps`, `date`.

### Gamification & Cosmetics
- **`user_progress`**: `user_id` (`unique`), `xp`, `level`, `total_xp_earned`.
- **`user_streak`**: `user_id` (`unique`), `current_streak`, `best_streak`, `last_login_date?`, `streak_freezes`.
- **`achievement`** & **`user_achievement`**: `@@unique([user_id, achievement_id])`.
- **`avatar`** & **`user_avatar`**: `@@unique([user_id, avatar_id])`.
- **`mission`** & **`user_mission`**: `@@unique([user_id, mission_id])`.
- **`reward`** & **`user_reward`**: XP redemption catalog (`AI_TIME`, `DISCOUNT`, `PREMIUM_THEME`, `SESSION_MINUTES`).
- **`leaderboard_entry`**: `user_id`, `xp`, `rank`, `month`, `year` (`@@unique([user_id, month, year])`).
- **`user_activity_log`**: `user_id`, `action_type` (`ActionType`), `meta_data` (`Json?`).
- **`cosmetic_item`** & **`user_cosmetic`**: `type` (`CosmeticType`), `key` (`unique`), `name`, `image_url?`, `rarity`, `unlock_type`, `unlock_value`; `@@unique([user_id, cosmetic_id])`.

---

## 3. Enums (`16` Total)

- `UserRole`: `STUDENT`, `MENTOR`, `ADMIN`, `COLLEGE_ADMIN`, `SUPER_ADMIN`
- `BookingStatus`: `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`
- `SessionType`: `ONE_ON_ONE`, `GROUP`, `WEBINAR`
- `PaymentMethod`: `RAZORPAY`, `WALLET`
- `PaymentStatus`: `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `REFUNDED`
- `MessageType`: `TEXT`, `FILE`, `IMAGE`, `SYSTEM`
- `RoomType`: `BRANCH`, `YEAR`, `GENERAL`, `PLACEMENT`, `SESSION`
- `Priority`: `LOW`, `MEDIUM`, `HIGH`, `URGENT`
- `ResultsSource`: `MANUAL_ENTRY`, `SCRAPED`, `IMPORTED`
- `AchievementType`: `QUIZ`, `STREAK`, `FORUM`, `ASSIGNMENT`, `LEVEL`
- `Rarity`: `COMMON`, `RARE`, `EPIC`, `LEGENDARY`, `MYTHIC`
- `AvatarUnlockType`: `XP`, `LEVEL`, `STREAK`, `LEADERBOARD`, `ADMIN`
- `MissionType`: `DAILY`, `WEEKLY`
- `ActionType`: `LOGIN`, `QUIZ_COMPLETED`, `QUIZ_SCORE_90`, `WATCH_VIDEO`, `FORUM_POST`, `ANSWER_ACCEPTED`, `ASSIGNMENT_SUBMITTED`
- `RewardType`: `AI_TIME`, `DISCOUNT`, `PREMIUM_THEME`, `SESSION_MINUTES`
- `CosmeticType`: `FRAME`, `TITLE_CARD`, `BADGE`, `CHAT_FLAIR`

*(Total: 16 enum blocks declared in `backend/prisma/schema.prisma`.)*

---

## 4. `backend/lib/db.ts` Client Singleton & Aliasing

`backend/lib/db.ts` initializes `PrismaClient` once per hot-reload cycle (`globalThis.prisma` outside production) and dynamically attaches lowercase singular aliases on `db` (`db.user`, `db.userProfile`, `db.mentorProfile`, `db.userSettings`) mapped to Prisma's plural model properties (`db.users`, `db.user_profiles`, etc.).

---

## 5. Migrations & Seed / Ops Scripts (`backend/scripts/`)

### Migrations
- `20251112111440_add_resources_model`
- `20251112115950_fix_resource_user_relation`

```bash
npm run db:generate                                            # Generate Prisma Client
npm run db:push                                                # Sync schema directly to DB
npx prisma migrate deploy --schema=backend/prisma/schema.prisma # Apply SQL migrations
```

### Seed, Admin & Debug Scripts
| Script | Command | Purpose |
|---|---|---|
| `backend/scripts/create-admin.ts` | `npx tsx backend/scripts/create-admin.ts` | Seeds `admin@learnwave.com` / `admin123` (`ADMIN`) if absent. |
| `backend/scripts/create-test-user.ts` | `npx tsx backend/scripts/create-test-user.ts` | Creates sample local student account. |
| `backend/scripts/seed-mentors.js` | `node backend/scripts/seed-mentors.js` | Seeds 3 approved sample mentors (`jane.doe`, `robert.smith`, `emily.chen` / `password123`). |
| `backend/scripts/seed-gamification.js` | `node backend/scripts/seed-gamification.js` | Seeds initial `achievement`, `avatar`, `mission`, and `reward` catalog rows. |
| `backend/scripts/seed/seed-cosmetics.ts` | `npx tsx backend/scripts/seed/seed-cosmetics.ts` | Syncs `AVATAR_FRAMES` from `frontend/lib/avatar-frames.ts` into `cosmetic_item`. |
| `backend/scripts/process-pdfs.ts` | `npm run process-pdfs` | Batch-extracts unprocessed PDF resources from `uploads/resources/` into `document_chunks`. |
| `backend/scripts/create-env-local.ps1` / `.bat` | Manual execution | Generates starter `.env.local` template files. |
| `backend/scripts/debug/*` | `node` / `npx tsx` | Diagnostics for mentors (`check-mentors.js`, `debug-mentors-sync.js`), profile sync (`check-profile-sync.js`), resources (`check-resources.ts`), sessions (`check-sessions.js`), DB health (`db-check.js`), Gemini (`list-gemini-models.ts`, `test-gemini.ts`), and `pdf-parse` import (`test-pdf-import.js`). |
