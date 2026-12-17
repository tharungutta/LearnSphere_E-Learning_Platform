# LearnSphere Frontend Design Audit (`DESIGN_AUDIT.md`)

## 1. Existing Stack & Architecture
- **Framework:** React `19.3.1`, Vite `8.4.2`, Tailwind CSS `3.4.19`, React Router `7.18.7`, Redux Toolkit `2.16.0`.
- **Animation & Charts:** `motion` (`15.0.2`), `animejs` (`5.0.1`), `recharts` (`3.11.3`), `apexcharts` (`8.10.1`), `@xyflow/react` (`13.1.0`), `lucide-react` (`1.91.0`).
- **Fonts:** `@fontsource-variable/bricolage-grotesque` (display) and `@fontsource-variable/geist` (UI/body).
- **Dashboard Data Dependencies:**
  - `GET /api/me/dashboard` -> `courses`, `week`, `leaderboard`, `recommended`, `notes`, `certificates`, `overallProgressPercent`, `streak`, `xp`, `totalMinutesWeek`
  - `GET /api/progress/continue-learning` -> `items` (thumbnail, `courseTitle`, `lessonTitle`, `positionSec`, `courseSlug`)
  - `GET /api/challenges/daily` -> `challenge` (`title`, `description`, `difficulty`, `xpReward`, `category`)
  - `GET /api/flashcards/statistics` -> `stats` (`dueCards`, `masteredCards`, `totalCards`)
  - `GET /api/activity/heatmap` -> `days`, `stats` (`activeDays`, `currentStreak`, `longestStreak`, `totalStudyMinutes`)
  - `GET /api/roadmaps/my-roadmaps` -> `roadmaps` (milestones, `progressPercent`, `targetRole`)

## 2. Structural & Visual Problems Identified
1. **Repetitive Card Monoculture:** `StudentDashboard.jsx` renders nearly every block with `SpotlightCard` or `GlassPanel` sharing identical `rounded-2xl` / `rounded-[20px]` borders, padding, and text-only stat layouts.
2. **Weak First-Viewport Hierarchy:** The 4 top metric cards (`Overall Progress`, `Study Streak`, `Total XP`, `Flashcards Due`) are flat number boxes with no bespoke visual identity or immediate "what to do next" spatial focus.
3. **Under-differentiated Tool Cards:** `AI Tutor`, `Code Studio`, `SQL Lab`, `Flashcards`, and `Daily Challenge` lack domain-specific mini-previews (e.g., code editor snippet, relational table preview, physical card stack, or skill-node mini-graph).
4. **Static Background & Surface Separation:** Surfaces rely heavily on generic translucent blur rather than architectural dot grids, topographic contours, mineral-stone/porcelain contrast, and directional lighting.
5. **Long Page Scroll:** Sections stack vertically in uniform rows instead of a deliberate 4-viewport editorial command center.

## 3. Proposed Reconstruction (Aether Studio)
- Replace generic card wrappers with **12 purpose-built card components** (`CourseProgressCard`, `StudyStreakCard`, `XPCard`, `FlashcardsCard`, `ContinueLearningCard`, `DailyChallengeCard`, `AITutorCard`, `CodeStudioCard`, `SQLLabCard`, `RoadmapCard`, `LearningAnalyticsCard`, `AchievementCard`).
- Introduce `AetherBackground` with 3 distinct architectural modes (`editorial`, `canvas`, `atelier`) and calm mode for editors/labs.
- Prototype **3 genuinely distinct dashboard concepts** in `/preview/aether-1`, `/preview/aether-2`, and `/preview/aether-3` for visual approval before modifying production `StudentDashboard.jsx`.
