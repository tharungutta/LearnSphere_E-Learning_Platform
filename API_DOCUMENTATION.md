# LearnSphere API Documentation

- **Auth (`/api/auth`):** `POST /register`, `POST /login`, `POST /google`, `POST /refresh`, `POST /logout`, `GET /me`, `POST /instructors/register`
- **Courses & Tutors (`/api/courses`, `/api/tutors`):** `GET /api/courses`, `GET /api/courses/:slug`, `POST /api/courses/:idOrSlug/enroll`, `GET /api/tutors`, `GET /api/tutors/:id`
- **Video Continuity (`/api/progress`, `/api/learn`):** `GET/PUT /api/progress/lessons/:lessonId`, `GET /api/progress/continue-learning`, `GET /api/learn/:slug`, `PUT /api/learn/:courseId/lessons/:lessonId/progress`, `POST /api/learn/:courseId/{quiz,project,notes}`
- **AI Tutor & Summarizer (`/api/ai`):** `GET /api/ai/status`, `GET/POST /api/ai/conversations`, `GET/PATCH/DELETE /api/ai/conversations/:id`, `POST /api/ai/conversations/:id/messages`, `GET/POST /api/ai/lessons/:lessonId/summaries`, `POST /api/ai/summaries/:id/save-note`
- **Code Studio (`/api/playground`):** `GET /languages`, `POST /execute`, `GET/POST/PATCH/DELETE /programs`
- **SQL Lab (`/api/sql`):** `GET /datasets`, `GET /datasets/:id`, `POST /exercises/:id/submit`, `GET/POST/DELETE /queries`
- **Coding Challenges (`/api/challenges`):** `GET /daily`, `GET /`, `GET /:slug`, `POST /:id/run`, `POST /:id/submit`, `GET /my/submissions`
- **Flashcards (`/api/flashcards`):** `GET/POST/DELETE /decks`, `GET/POST/DELETE /cards`, `POST /generate`, `GET /due`, `POST /cards/:id/review`, `GET /statistics`
- **Roadmaps (`/api/roadmaps`):** `GET /templates`, `POST /generate`, `GET /my-roadmaps`, `PATCH /:id/milestones/:milestoneId`, `DELETE /:id`
- **Activity Heatmap (`/api/activity`):** `GET /heatmap`, `GET /daily/:date`
