# LearnSphere — Project Context

**Goal:** a company-grade MERN e-learning platform (students, instructors, admins) built for the Frigga Cloud Labs technical assessment (MongoDB, Express, React, Node). Judged on implementation, code quality, problem solving, AI-tool usage (genuine Code0 use is mandatory), functionality/testing, GitHub/docs, and the author's independent understanding.

**Hard rules:** MongoDB stays the primary DB. No mock data in the UI: every stat comes from the database. No fabricated testimonials, partners or counts. Never claim a test, review or integration that did not run. Admin role is never selectable at registration. Paid content is never unlocked by a frontend callback.

## Stack
Frontend: React 19, Vite, Redux Toolkit, React Router, Tailwind CSS 3, Motion, Anime.js, Lucide, Recharts.
Backend: Node 22, Express 4, Mongoose, MongoDB, JWT (httpOnly cookie), bcryptjs, Zod, helmet, express-rate-limit.
Planned: Cloudinary, Razorpay (test), PDFKit certificates, optional Gemini/Anthropic assistant.

## Architecture
`server/src`: config, models, middleware (auth, validate, security, error), routes, utils (pure logic, unit tested), scripts/seed.
`client/src`: store (auth, ui), lib (api, useFetch), components, pages. Vite dev server on fixed port 5173 proxies `/api` to 5000, so the browser is same-origin and cookies work.
Course content (modules, lessons) is embedded in the Course document. Per-user state lives in Enrollment, LessonProgress, Activity, Note, Review.

## Key decisions
- Cookie auth + strict `ALLOWED_ORIGINS` check on every non-GET request (fixes the old "Invalid request origin" problem without disabling security).
- Media `source` of locked lessons is stripped from public course responses.
- Lesson durations are learned from the player the first time a lesson is played.
- Completion = watched >= 90% or explicit button; course % computed server-side.
- Learning time comes from real player ticks (delta capped at 30s per request).
