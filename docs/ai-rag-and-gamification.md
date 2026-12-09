# AI, RAG & Gamification Engines

This guide documents LearnWave's two core domain engines under `backend/lib/`: **Google Gemini AI / PDF RAG** and **XP / Level / Cosmetic Gamification**.

---

## 1. AI & RAG Architecture

### Provider Setup (`backend/lib/ai-config.ts`)
- **SDK:** `@google/generative-ai` (`GoogleGenerativeAI`).
- **Active Provider:** `GeminiProvider` registered by `AIManager` on startup when `process.env.GEMINI_API_KEY` is non-empty. No other LLM provider (such as OpenAI or ZAI) is active.
- **Automatic Model Fallback Chain:** `GeminiProvider` iterates through:
  1. `gemini-2.5-flash`
  2. `gemini-2.5-flash-lite`
  3. `gemini-2.0-flash-exp`
  If a model throws an error (other than quota errors normalized below), it advances `_currentCandidateIndex` and retries recursively.
- **Error Mapping (`backend/lib/ai-route-utils.ts`):**
  - Missing `GEMINI_API_KEY` -> `AIConfigurationError` -> HTTP `503 Service Unavailable`.
  - Gemini HTTP `429` / quota messages -> HTTP `429 Too Many Requests`.

### VTU Prompt Services (`backend/lib/ai-config.ts` & `src/app/api/ai/*`)
| Endpoint | Helper / Prompt Mode | Features |
|---|---|---|
| `POST /api/ai/chat` | `FEATURE_SYSTEM_PROMPTS` (`smart-tutor`, `content-generator`, `qa-assistant`, `summarizer`, `exam-prep`, `code-debugger`) | Contextualizes replies by optional `subject` and `semester`. |
| `POST /api/ai/rag-chat` | `searchDocumentChunks` + `buildContextFromChunks` | Grounds answers in processed `document_chunks` with source title and page number citations. |
| `POST /api/ai/summarize` | `summarizeNotes(content, subject, topic)` | Structured exam summary (`Main Concepts`, `Important Points`, `Examples`, `Study Tips`). |
| `POST /api/ai/explain` | `explainConcept(concept, subject, context)` | Definition, examples, diagrams-in-text, misconceptions, and exam tips. |
| `POST /api/ai/generate-quiz` | `generateQuizQuestions(...)` + `parseQuizQuestionsJson()` | Strips markdown code fences and parses a validated 4-option MCQ JSON array (`question`, `options[4]`, `correctAnswer`, `explanation`). |
| `POST /api/ai/assignment-help` | `generateAIResponse` | Provides conceptual approaches and assignment guidance tailored to topic/type/subject. |

### PDF Ingestion & Retrieval Pipeline (`backend/lib/pdf-processor.ts`)

```mermaid
flowchart LR
  Upload["PDF Stored in uploads/resources/"] --> Trigger["POST /api/resources/process or npm run process-pdfs"]
  Trigger --> Extract["extractPDFWithPages() via pdf-parse"]
  Extract --> Split["Split on form-feed (\\f) or 2,000-char pages"]
  Split --> Chunk["chunkText(pageText, maxTokens=500)"]
  Chunk --> Store[("Insert into PostgreSQL document_chunks + resources.processed=true")]
  Query["User Question -> POST /api/ai/rag-chat"] --> Filter["Filter resources by resourceIds / subject / semester"]
  Filter --> Score["searchDocumentChunks(): keyword frequency x unique term coverage"]
  Store --> Score
  Score --> Prompt["buildContextFromChunks(top 5) -> GeminiProvider"]
```

- **Token Estimation:** `estimateTokens(text)` approximates `Math.ceil(text.length / 4)`.
- **Retrieval Reality Check:** `searchDocumentChunks()` executes in JavaScript over PostgreSQL rows fetched from `document_chunks`. It scores each chunk by keyword match counts (`term.length > 2`) multiplied by `(uniqueTermsFound / queryTerms.length)`. **Vector embeddings (`pgvector` / cosine similarity) are not currently used.**

---

## 2. Gamification & Cosmetics Engine

### Level Progression Formula (`frontend/lib/xp-config.ts`)
- **Level from XP:** `calculateLevel(xp) = Math.min(Math.floor(Math.sqrt(xp / 100)) + 1, 50)`
- **XP Threshold for Level:** `xpForLevel(level) = (level - 1)^2 * 100`
  - Level `1`: `0` XP
  - Level `2`: `100` XP
  - Level `5`: `1,600` XP
  - Level `10`: `8,100` XP
  - Level `25`: `57,600` XP
  - Level `50` (`MAX_LEVEL`): `240,100` XP

### XP Action Rules & Daily Caps (`XP_RULES`)

| Action (`ActionType`) | XP Awarded | Daily Cap | Triggered By |
|---|---|---|---|
| `LOGIN` | `+10` | `1` / day | `POST /api/auth/login` |
| `WATCH_VIDEO` | `+25` | `5` / day | `XP_RULES` rule |
| `FORUM_POST` | `+10` | `5` / day | `POST /api/student/community/post` |
| `QUIZ_COMPLETED` | `+50` | Unlimited | `POST /api/student/quiz/submit` |
| `QUIZ_SCORE_90` | `+30` | Unlimited | `POST /api/student/quiz/submit` (`score >= 90`) |
| `ANSWER_ACCEPTED` | `+40` | Unlimited | `ActionType` enum rule |
| `ASSIGNMENT_SUBMITTED` | `+80` | `1` / day | `ActionType` enum rule |

### XP & Streak Mechanics (`backend/lib/xp-engine.ts` & `backend/lib/streak-engine.ts`)
1. **`awardXP(userId, action, metadata)`**:
   - Checks daily cap count in `user_activity_log` since midnight (`00:00:00`).
   - Inserts `user_activity_log` row and increments `xp` and `total_xp_earned` in `user_progress`.
   - Recomputes `calculateLevel(progress.xp)`. On level-up: updates `user_progress.level`, creates `LEVEL_UP` notification, grants eligible milestone cosmetic frames & titles via `grantLevelRewards()`, and writes `LEVEL_REWARD` notifications.
   - Calls `checkAchievementUnlocks()` (currently logs to console as a `TODO` placeholder).
2. **`updateStreak(userId)`**:
   - Increments `current_streak` and updates `best_streak` on consecutive daily logins; resets `current_streak` to `1` if one or more days are missed (`streak_freezes` consumption is marked `TODO`).

### Milestone Titles & Cosmetic Frames (`frontend/lib/level-rewards.ts` & `frontend/lib/avatar-frames.ts`)
- **Level Milestones (`LEVEL_REWARDS`):**
  - Lv `1`: *Newcomer*
  - Lv `5`: *Rising Scholar* + `bronze-frame`
  - Lv `10`: *Dedicated Learner* + `silver-frame`
  - Lv `15`: *Knowledge Seeker*
  - Lv `20`: *Subject Expert* + `gold-frame`
  - Lv `25`: *Scholar*
  - Lv `30`: *Distinguished Scholar* + `platinum-frame`
  - Lv `40`: *Master Learner* + `diamond-frame`
  - Lv `50`: *LearnWave Legend* + `legendary-frame`
- **Collector Illustrated Frames (`public/frames/*.png`, `levelRequired: 1`):**
  - `tidal-otter-frame` (*Tidal Breeze*, Rare) -> `/frames/tidal-otter.png`
  - `festival-lion-frame` (*Festival Lion*, Epic) -> `/frames/festival-lion.png`
  - `bluebells-frame` (*Bioluminescent Bluebells*, Rare) -> `/frames/bioluminescent-bluebells.png`
  - `crafter-frame` (*Master Crafter*, Epic) -> `/frames/crafter-forge.png`
  - `wonderpainter-frame` (*Solar Wonderpainter*, Legendary) -> `/frames/wonderpainter-solar.png`
- Rendered cleanly across avatars, leaderboards, chat, and topbars via `FramedAvatar` (`frontend/components/ui/FramedAvatar.tsx`).
