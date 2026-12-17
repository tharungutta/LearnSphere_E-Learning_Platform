# Development Progress
## Completed (v1 Foundation)
- Server: User, Course, Enrollment, LessonProgress, Activity, Note, Review models; auth, courses (search/filter/sort/pagination, categories, detail with rating distribution + related), enrollment (free), reviews, learn (progress, notes), dashboard (weekly minutes, streak, recommendations), wishlist.
- Security: Zod validation, origin allowlist, Mongo-operator sanitizer, rate limits, helmet, bcrypt(12), JWT cookie, ownership-scoped note delete, locked-lesson source stripping.
- Client: design tokens (light/dark), Home, Courses, CourseDetail, Login, Register (strength meter, confirm), Onboarding, Dashboard (collapsible sidebar, Recharts), Learn (YouTube/MP4 player, resume, auto-save, notes, shortcuts, focus mode), Ctrl+K palette, toasts, error boundary, 404.
- Tooling: CI workflow, .coderabbit.yaml, seed script (8 courses, demo users).
## Dependencies
server: express, mongoose, jsonwebtoken, bcryptjs, zod, cors, helmet, express-rate-limit, cookie-parser, dotenv, morgan. client: react, react-router-dom, @reduxjs/toolkit, react-redux, motion, animejs, lucide-react, recharts, tailwindcss@3, vite, fontsource (Bricolage Grotesque, Geist).
## Tests executed
See TEST_RESULTS.md.
## Pending
Everything in DEVELOPMENT_PLAN v2–v5. Wishlist/bookmark list page, reviews form UI, profile settings, PWA.
