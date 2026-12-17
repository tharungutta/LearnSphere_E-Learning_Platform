# AETHER STUDIO — Design System Specification (`AETHER_DESIGN_SYSTEM.md`)

## 1. Brand Identity
**AETHER STUDIO — The Interactive Learning Universe**
Editorial precision meets spatial engineering: warm **Porcelain** and **Mineral Stone** surfaces anchored by **Obsidian Ink**, energized selectively by **Electric Cobalt**, **Signature Lime**, and **Warm Coral**.

## 2. Color Foundation & Semantic Tokens
| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--aether-bg` | `#FAF9F5` (Porcelain) | `#101626` (Obsidian Ink) | Primary page canvas |
| `--aether-surface` | `#FFFFFF` | `#161F36` | Elevated primary cards |
| `--aether-stone` | `#E9E4D9` (Mineral Stone) | `#1E2945` | Secondary/recessed panels & borders |
| `--aether-ink` | `#101626` (Obsidian Ink) | `#FAF9F5` (Porcelain) | Primary headings & body text |
| `--aether-cobalt` | `#364BE8` (Electric Cobalt) | `#5B6EF5` | Primary action, progress, active state |
| `--aether-lime` | `#C7F36B` (Signature Lime) | `#C7F36B` | Mastery highlights, XP/streak energy |
| `--aether-coral` | `#FF926F` (Warm Coral) | `#FF926F` | Daily challenge, streak flame, alerts |

## 3. Typography
- **Display / Editorial Headlines:** `Bricolage Grotesque Variable`, tight tracking (`-0.03em`), strong scale contrast (`text-4xl`–`text-6xl` hero vs `text-xs` labels).
- **UI & Technical Copy:** `Geist Variable` with `tabular-nums` on all metrics, timers, and XP counters.
- **Code & SQL:** Monospace (`JetBrains Mono` / `ui-monospace`) inside `CodeStudioCard` and `SQLLabCard`.

## 4. `AetherBackground` Variants
- `editorial`: Porcelain/Obsidian canvas with crisp architectural dot-grid + directional Cobalt/Coral corner wash.
- `canvas`: Interactive coordinate grid with mouse-reactive radial spotlight + subtle topographic SVG contours.
- `atelier`: Dimensional layered geometric planes with Mineral Stone framing and slow ambient orbital drift.
- Respects `prefers-reduced-motion` (static dot-grid & contours remain rich without motion).

## 5. Specialized Card System (12 Distinct Identities)
1. `CourseProgressCard` — Radial SVG progress ring + module count + course artwork strip.
2. `StudyStreakCard` — Custom flame sculpture + 7-day interactive activity strip + streak copy.
3. `XPCard` — Dimensional rank emblem + Anime.js animated XP counter + level progress bar.
4. `FlashcardsCard` — 3-layer physical card stack + due count + tactile flip preview.
5. `ContinueLearningCard` — Cinematic thumbnail + lesson resume bar + timestamp badge.
6. `DailyChallengeCard` — Terminal/algorithm mini-illustration + difficulty + XP reward + action.
7. `AITutorCard` — Abstract neural-wave SVG + suggested prompt pills + direct launch.
8. `CodeStudioCard` — Syntax-colored dark editor preview + Java 21 / Python quick launch.
9. `SQLLabCard` — Miniature relational table preview + JOIN badge + quick query launch.
10. `RoadmapCard` — Connected skill-node SVG constellation + active milestone + progress.
11. `LearningAnalyticsCard` — Recharts `AreaChart` with Obsidian/Cobalt/Lime styling + totals.
12. `AchievementCard` — 3D medallion badge + earned XP rank + next milestone target.
