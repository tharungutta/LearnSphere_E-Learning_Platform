# LearnSphere — Engineering Learning Platform

Full-stack MERN platform featuring interactive engineering cohorts (English & Telugu tracks), **AI Personal Tutor**, **Code Studio** (Monaco + isolated Wandbox execution for Java OpenJDK 22, Python 3, C, C++, JavaScript), **SQL Lab** (`sql.js` WebAssembly + 7 educational databases + Interactive SQL Concepts), **Java Lab**, **DSA Studio** (with visualizer & company practice), **AI Lecture Summarizer**, **Cross-Device Video Timestamp Resume**, **SM-2 AI Flashcards**, **React Flow Career Roadmaps**, **25Q Assessments**, and **QR-Verified Certificates**.

## Local Setup

1. Copy `server/.env.example` to `server/.env` and configure `JWT_SECRET` (32+ chars), `MONGODB_URI` (or set `ALLOW_INMEMORY_DB=true` for local ephemeral development), and optional `GEMINI_API_KEY` / `GOOGLE_CLIENT_ID`.
2. Install & start backend:
   ```powershell
   cd learnsphere\server
   npm install
   npm run dev
   ```
3. Install & start frontend:
   ```powershell
   cd learnsphere\client
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173`.

## Verification

- Backend unit & security checks: `npm --prefix learnsphere/server test` (set `TEST_MONGODB_URI` to also run live DB integration tests).
- Frontend production build: `npm --prefix learnsphere/client run build`.
