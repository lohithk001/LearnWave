# Frontend Architecture & App Router Pages

LearnWave's UI runs on **Next.js 16 App Router** (`src/app/**`) with modular presentation components, hooks, styles, and contexts organized under `frontend/`.

---

## 1. Root Layout & Global Providers (`src/app/layout.tsx`)

`RootLayout` configures fonts and global providers across all `47` routes:
- **Fonts (`next/font/google`):** `Plus Jakarta Sans` (`--font-jakarta`) and `JetBrains Mono` (`--font-mono`).
- **Styling:** Loads `frontend/styles/globals.css` (Tailwind CSS v4 `@import "tailwindcss"`, `@import "tw-animate-css"`, `@custom-variant dark`, and CSS design variables).
- **Provider Stack:**
  1. `<ClerkProvider>` (`signInUrl="/auth/login"`, `signUpUrl="/auth/register"`, `signInFallbackRedirectUrl="/auth/post-login"`, `signUpFallbackRedirectUrl="/auth/post-login"`, `afterSignOutUrl="/"`)
  2. `<AuthProvider>` (`frontend/contexts/AuthContext.tsx`)
  3. `<UIProvider>` (`frontend/contexts/UIContext.tsx`)
  4. `<Toaster />` (`sonner` notifications) + `<Analytics />` (`@vercel/analytics/next`)
- **Redirects (`next.config.ts`):** Permanent (`308`) redirects from `/ai` and `/ai-assistant` -> `/student/ai-assistant`.

---

## 2. Navigation Shell & Shared Layout Components (`frontend/components/layout/`)

| Component | Role / Behavior |
|---|---|
| `DashboardLayout` (`dashboard-layout.tsx`) | Shared workspace frame for Student, Mentor, and Admin portals: switches between left/right desktop dock (`FloatingDock`) and mobile bottom navigation capsule + overflow `More` sheet (`pb-[5.25rem] md:pb-4`), wraps `<WorkspaceTopBar />`, and supports `fullHeight` mode (used by `/mentor/messages`). |
| `FloatingDock` (`FloatingDock.tsx`) | Desktop floating capsule (`expanded` 208px or collapsed 56px; bottom floating pill if `navType === 'bottom'`) + mobile bottom dock (`max 4` primary items + `More` drawer exposing secondary navigation, Settings, and Sign Out — intentionally omitting redundant Profile links already present in `WorkspaceTopBar`). |
| `Sidebar` (`Sidebar.tsx`) | Role-aware navigation definition mapping (`STUDENT`, `MENTOR`, `ADMIN` / `COLLEGE_ADMIN` / `SUPER_ADMIN`) onto `FloatingDock` with custom SVG `DockIcons`. |
| `WorkspaceTopBar` (`WorkspaceTopBar.tsx`) | Global search (`Cmd/Ctrl+K` quick palette across portal tools, resources, and mentors), dark/light theme toggle, `NotificationBell` (Student), and user avatar + `FramedAvatar` dropdown menu (`Profile`, `Settings`, `Sign Out`). |
| `WorkspacePrimitives` (`WorkspacePrimitives.tsx`) | `WorkspaceHeader`, `WorkspaceCard`, and `AttributeTile` UI primitives. |
| `FramedAvatar` (`frontend/components/ui/FramedAvatar.tsx`) | Renders user avatar photo or initials centered inside either milestone ring CSS styles or transparent PNG collector frames (`public/frames/*.png`) with automatic broken-image fallback and `compact` scaling. |

---

## 3. Complete App Router Page Inventory (`47` Routes)

### Public, Auth & System Pages (`9` Routes)
| Route | File | Rendered Components / Behavior |
|---|---|---|
| `/` | `src/app/page.tsx` | Public marketing landing page composing `LandingNav`, `LandingThemeToggler`, `LandingHero`, `LandingStatement`, `LandingAcademics`, `LandingCommunity`, `LandingMentorship`, `LandingHowItWorks`, `LandingConversion`, and `LandingFooter`. |
| `/resources` | `src/app/resources/page.tsx` | Server-rendered (`force-dynamic`) public VTU resource catalog querying `is_approved: true, is_public: true` rows via Prisma; supports URL query filters (`semester`, `branch`, `scheme`, `type`, `search`) and `PublicResourceDownloader`. |
| `/auth/login` | `src/app/auth/login/page.tsx` | Role-aware sign-in (`STUDENT`, `MENTOR`, `ADMIN`) via `SignInForm` (`AuthLayout`, `AuthIllustration`, `AuthSocialButton` Google OAuth, password reset & 2FA handling, direct post-login destination routing). |
| `/auth/register` | `src/app/auth/register/page.tsx` | Account registration (`STUDENT` or `MENTOR` application) via `SignUpForm` + Clerk OAuth button. |
| `/auth/sso-callback` | `src/app/auth/sso-callback/page.tsx` | Renders `AuthenticateWithRedirectCallback` inside `PortalHandoff`. |
| `/auth/post-login` | `src/app/auth/post-login/page.tsx` | OAuth callback handoff calling `resolvePostLoginDestination()` via `PortalHandoff`. |
| `/auth/mentor-success` | `src/app/auth/mentor-success/page.tsx` | Confirmation screen shown to mentors whose application status is pending admin review. |
| `/onboarding` | `src/app/onboarding/page.tsx` | First-time onboarding flow (`OnboardingFlow`) for collecting VTU college, branch, semester, USN, or submitting a mentor profile. |
| `/maintenance` | `src/app/maintenance/page.tsx` | Maintenance notice page reached via `src/proxy.ts` when global or portal maintenance mode is active. |

### Student Portal (`19` Routes)
| Route | File | Primary UI Component / Data Source | Persistence Status |
|---|---|---|---|
| `/student` | `src/app/student/page.tsx` | Workspace home shell rendering `WelcomeCard` + `HomeContent` (and `?page=` deep links for SPA views; responsive `pl-0 md:pl-[...]` mobile dock layout). | Live DB (`/api/auth/me`, `/api/gamification/progress`, `/api/announcements`, `/api/sessions`) |
| `/student/ai-assistant` | `src/app/student/ai-assistant/page.tsx` | `AIAssistant`: 4 modes (`Tutor`, `Notes`, `Quiz`, `Coach`) via `ChatTutorPanel` (with mobile bottom-sheet thread/RAG drawer + Web Speech API voice input) and `StudyToolsPanel` (`NotesAndExplainerPanel`, `QuizPracticePanel`, `AssignmentCoachPanel`). | Live Gemini API (`/api/ai/*`) + browser `localStorage` threads |
| `/student/resources` | `src/app/student/resources/page.tsx` | `ResourceHub`: VTU branch/semester/subject notes, virtual library, `<iframe>` inline PDF preview, downloads (`/api/uploads`), and upvoting (`/api/resources/rate`). | Live DB (`/api/resources`, `/api/student/resources`, `/api/uploads`) |
| `/student/mentors` | `src/app/student/mentors/page.tsx` | `Mentors` + `MentorProfileDrawer` + `BookSessionModal`: browse approved mentors, filter expertise, book sessions, start chat. | Live DB (`/api/mentors`, `/api/mentors/book`, `/api/messages/init`) |
| `/student/sessions` | `src/app/student/sessions/page.tsx` | `BookedSessions`: list and cancel upcoming mentorship bookings. | Live DB (`/api/sessions`, `/api/sessions/cancel`) |
| `/student/messages` | `src/app/student/messages/page.tsx` | `StudentMessages`: master-detail mobile/desktop chat UI polling room messages every `5s`. | Live DB (`/api/messages/*`) via 5s polling |
| `/student/community` | `src/app/student/community/page.tsx` | `Community`: campus social feed, post creation, likes, study groups, and college rankings. | Live DB (`/api/student/community*`, `/api/community/college-rankings`) |
| `/student/forum` | `src/app/student/forum/page.tsx` | Re-exports/renders `Community` view under `/student/forum`. | Live DB |
| `/student/leaderboard` | `src/app/student/leaderboard/page.tsx` | Global, Monthly, and Branch/Semester XP leaderboards with `FramedAvatar` & search. | Live DB (`/api/gamification/leaderboard`) |
| `/student/gamification` | `src/app/student/gamification/page.tsx` | XP progress hero, level progress bar, streak counters, and active daily/weekly missions. | Live DB (`/api/gamification/progress`, `/api/gamification/missions`) |
| `/student/rewards` | `src/app/student/rewards/page.tsx` | `LevelPath`: 50-level visual milestone roadmap (`LEVEL_REWARDS`). | Live DB (`/api/gamification/progress`) |
| `/student/profile` | `src/app/student/profile/page.tsx` | `Profile`: avatar upload/removal, equipped frame & title display, academic details, account deletion. | Live DB (`/api/student/profile*`, `/api/student/account`) |
| `/student/profile/customization` | `src/app/student/profile/customization/page.tsx` | `CustomizationStudio`: preview and equip unlocked collector PNG frames & milestone rings/titles. | Live DB (`/api/student/profile/frame`, `/api/student/profile/title`) |
| `/student/settings` | `src/app/student/settings/page.tsx` | `Settings`: profile editor, security password change, notification preferences, UI navigation mode switch (`side`/`bottom`). | Live DB + `UIContext` |
| `/student/announcements` | `src/app/student/announcements/page.tsx` | Filterable student circulars and announcements polling every `20s` via `useRealtimeUpdates`. | Live DB (`/api/student/announcements`) |
| `/student/quiz` | `src/app/student/quiz/page.tsx` | AI MCQ quiz generator (`/api/ai/generate-quiz`) with XP awards (`/api/student/quiz/submit`) and fallback static questions (`mockQuestions`) if AI fails. | Hybrid (Live AI + XP API / Static fallback) |
| `/student/placement` | `src/app/student/placement/page.tsx` | Placement prep tabs, company cards, practice tracker, and mock interview dialog backed by in-file sample arrays (`mockResources`, `mockCompanies`, `mockProblems`). | **Client Prototype (Static mock data)** |
| `/student/results` | `src/app/student/results/page.tsx` | VTU semester marks/SGPA/CGPA viewer backed by in-file `mockResults` and `mockAnalytics`. | **Client Prototype (Static mock data)** |
| `/student/timetable` | `src/app/student/timetable/page.tsx` | Weekly class schedule viewer backed by in-file `mockTimetable`. | **Client Prototype (Static mock data)** |

*(Count note: `/student` + `18` sub-routes = `19` page files under `src/app/student/`, making `9` public/auth + `19` student + `10` mentor + `9` admin = **`47` App Router pages total**.)*

### Mentor Portal (`10` Routes)
| Route | Component (`frontend/mentors/components/`) | Purpose |
|---|---|---|
| `/mentor` | `MentorPageShell` + `MentorDashboard` | Default mentor landing route; redirects legacy `?page=...` query links to dedicated sub-routes. |
| `/mentor/dashboard` | `MentorDashboard` | KPI banner (earnings, students, rating, sessions, hours), contribution heatmap, and booking distribution charts (`Recharts`). |
| `/mentor/students` | `MentorStudents` | Searchable directory of students booked with the mentor + quick message launch. |
| `/mentor/sessions` | `MentorSessions` | Session calendar/list, status updates (`CONFIRMED`, `COMPLETED`, `CANCELLED`), and meeting link management. |
| `/mentor/earnings` | `MentorEarnings` | Payout ledger and session revenue breakdown. |
| `/mentor/resources` | `MentorResources` | Upload, categorize (VTU scheme/branch/semester/subject/module), and manage mentor study PDFs. |
| `/mentor/performance` | `MentorDashboard` | Dedicated performance view wrapping analytics metrics. |
| `/mentor/messages` | `MentorPageShell(fullHeight)` + `MentorMessages` | Master-detail mobile/desktop student chat inbox polling `/api/messages/*` every `5s`. |
| `/mentor/profile` | `MentorProfile` | Bio, hourly rate, expertise tags, and resume URL settings. |
| `/mentor/settings` | `MentorSettings` | Availability status, session preferences, and account settings. |

### Admin Portal (`9` Routes)
| Route | Component (`frontend/admin/components/`) | Purpose |
|---|---|---|
| `/admin` | `DashboardView` (+ `?page=` legacy redirect map) | Platform overview KPIs, recent pending mentor applications, and admin console layout (`Sidebar` + `WorkspaceTopBar`). |
| `/admin/users` | `AdminPageShell` + `UsersView` | Searchable user directory across roles with user deletion (`GET`/`DELETE /api/admin/users`). |
| `/admin/mentors` | `AdminPageShell` + `MentorsView` | Filterable (`pending`, `approved`, `rejected`) mentor application table and transactional approve/reject/revoke actions (`/api/admin/mentors/approve`). |
| `/admin/sessions` | `AdminPageShell` + `SessionsView` | Platform session bookings ledger with status & meeting-link editing (`/api/admin/sessions`). |
| `/admin/resources` | `AdminPageShell` + `ResourcesView` | Upload notes, approve mentor submissions, toggle public catalog visibility, and delete resources (`/api/admin/resources`). |
| `/admin/announcements` | `AdminPageShell` + `AnnouncementsView` | Create and publish targeted announcements by priority, branch, year, and role (`/api/admin/announcements`). |
| `/admin/analytics` | `AdminPageShell` + `AnalyticsView` | Platform-wide charts and metrics (`/api/admin/analytics`). |
| `/admin/settings` | `AdminPageShell` + `SettingsView` | Feature flags (`ai_assistant_enabled`, `forum_enabled`, `resources_enabled`, `mentorship_enabled`, `announcements_enabled`) and global/per-role maintenance toggles (`/api/admin/settings`). |
| `/admin/profile` | `src/app/admin/profile/page.tsx` | Administrator profile overview inside `DashboardLayout`. |
