# LearnSphere — AI-Powered E-Learning Platform Upgrade Plan

## 1. Architecture Summary
Preserves the existing MERN stack (MongoDB/Mongoose, Express.js ESM, React 19 + Redux Toolkit + Vite, Tailwind CSS) while adding 9 integrated learning modules and redesigning the frontend in **Celestial Academy** (`#F0F7FF`, `#FFFFFF`, `#BFDBFE`, `#0284C7`, `#0F766E`, `#0F172A`, zero purple).

## 2. Implementation Phases
- **Phase 1 — Foundation:** Env config, database models/indexes, shared activity & XP service (`services/activityService.js`), AI provider service (`services/aiService.js`), isolated code execution service (`services/executionService.js`), SQL sandbox service (`services/sqlService.js`).
- **Phase 2 — Learning Continuity:** Cross-device video timestamp resume (`/api/progress/*`), Continue Learning hero card, 365-day Learning Activity Heatmap (`/api/activity/*`).
- **Phase 3 — Programming Practice:** Code Studio (`/api/playground/*` with Monaco Editor + Piston/Judge0), Query Lab (`/api/sql/*` with `sql.js` WebAssembly + 7 datasets + server-side grading), Daily Coding Challenges (`/api/challenges/*` with 30 original problems & hidden tests).
- **Phase 4 — AI Learning:** AI Personal Tutor (`/api/ai/*` with SSE streaming, Socratic mode, English/Telugu/Hindi), Lecture Intelligence Summarizer (`/api/lessons/:lessonId/summaries`), AI Flashcards & SM-2 Spaced Repetition (`/api/flashcards/*`).
- **Phase 5 — Personalized Roadmaps:** Adaptive Roadmaps (`/api/roadmaps/*`) with React Flow graph + 11 career paths + catalog course matching.
- **Phase 6 — Celestial Academy UI:** Complete frontend redesign, 3-column animated Auth Card (from zip), Left-side Video Studio controls (Transcript, Code, Notes, AI, Quiz, Capstone), Profile Photo + "Hi, [Name]" dashboard greeting, expandable sidebar navigation.
- **Phase 7 — QA & Documentation:** Unit + integration tests, production build, and full documentation suite.

## 3. Database & Security Invariants
- All user-owned resources scoped by `req.user._id`; hidden coding test cases never leave the server; student code never runs via `eval` or `child_process` on the Express server; student SQL runs against isolated in-memory SQLite (`sql.js`) datasets; AI/execution keys remain server-side.
