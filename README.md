# LearnSphere — AI-Powered E-Learning Platform

Full-stack MERN platform featuring **Celestial Academy** UI, **LearnSphere AI Tutor**, **Code Studio** (Monaco + isolated Piston execution), **Query Lab** (`sql.js` WebAssembly + 7 educational databases), **30 Daily Coding Challenges**, **AI Lecture Summarizer**, **Cross-Device Video Timestamp Resume**, **SM-2 AI Flashcards**, **React Flow Personalized Roadmaps**, and a **365-Day Learning Activity Heatmap**.

## Local Setup
1. Copy `server/.env.example` to `server/.env` and set `JWT_SECRET` (32+ chars), `MONGODB_URI`, and optional `GEMINI_API_KEY` / `GOOGLE_CLIENT_ID`.
2. Install & start backend:
   ```bash
   cd learnsphere/server && npm install && node src/index.js
   ```
3. Install & start frontend:
   ```bash
   cd learnsphere/client && npm install && npm run dev
   ```
4. Open `http://localhost:5173`.
