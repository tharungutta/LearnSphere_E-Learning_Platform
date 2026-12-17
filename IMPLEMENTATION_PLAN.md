# LearnSphere — Product Transformation Implementation Plan

## Confirmed Audit Findings
1. **Repository & DB**: `server/.local_db/` is untracked in `.gitignore`; `server/src/config/db.js` silently falls back to `mongodb-memory-server` even in production; `/api/health` lacked real DB status.
2. **Payment Integrity**: `POST /api/me/subscription` and paid checkout routes in `courses.js` simulated paid completions and awarded `+100` XP for plan purchases without payment gateway verification.
3. **Admin Analytics & Lifecycle**: `server/src/routes/admin.js` returned hardcoded 6-month revenue/enrollment arrays; `instructor.js` allowed direct `published` creation bypassing admin review.
4. **Progress & Assessment Security**: `progress.js` did not validate `Enrollment` or course-lesson ownership; `POST /api/activity/dsa-solve` awarded `+25` XP without verifying a submitted solution; `executionService.js` labeled `openjdk-jdk-22+36` as `Java 21 (LTS)`.
5. **Upload Security**: `uploads/` was exposed publicly via `/uploads` without separating private resumes and instructor qualification certificates.

## Execution Phases
- **Phase 1 (Backend & Security)**: Harden `.gitignore`, `db.js`, `upload.js` + private file route, `me.js` & `courses.js` payment/enrollment checks, `admin.js` real aggregations + `AuditLog` + pagination, `instructor.js` `draft -> pending -> published/rejected/archived` workflow, `progress.js`/`learn.js` ownership checks, and `activity.js`/`challenges.js` server-verified DSA execution.
- **Phase 2 (Design System & Student Workspace)**: Author `DESIGN.md` (**CARBON / SIGNAL** system), build modular workspace shell (`Layout.jsx`, `CommandPalette.jsx`, global Focus Timer), and rebuild `StudentDashboard.jsx` into focused modules under `client/src/features/student-dashboard/`.
- **Phase 3 & 4 (Instructor & Admin Consoles)**: Rebuild `InstructorDashboard.jsx` (Visual Course Builder with drag-and-drop ordering, Media Library + Drive sync, Student & Assessment grading, real analytics) and `AdminDashboard.jsx` (KPIs, Users pagination + drawer, Approval inbox with private cert viewer, System Status, Audit Logs, CSV export).
- **Phase 5 & 6 (Auth, Learning Studio & Unified Practice/Revision)**: Redesign Auth & Onboarding pages, enhance `LearningStudio.jsx`, convert `ProctoredQuiz.jsx` to a reliable timed assessment without unnecessary camera/mic access, consolidate `Practice Studio` and `Revision Center`, and wire adaptive roadmaps & dockable AI Tutor.
- **Phase 7 (Cleanup, Verification & Docs)**: Remove obsolete `Aether`/`Crystal`/`GlassSystem`/`LearnSphere3DOrb` files, run backend tests + production build + browser Unslop audit across viewports, and update `CODE0_EXPERIENCE.md`, `HANDOVER.md`, and `README.md`.
