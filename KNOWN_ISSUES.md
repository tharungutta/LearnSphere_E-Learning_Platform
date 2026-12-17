# Known Issues
1. **Not visually verified in a browser.** Build and API are verified; layouts, animations and the YouTube player were not seen running. Check responsive layouts first.
2. **Seed video IDs are unverified.** They are well-known public YouTube lectures, but IDs were entered from memory and not played. If one fails, the player shows an error. Replace the ID in `server/src/scripts/seed.js` and run `npm run seed -- --reset`. Durations fill in automatically on first play.
3. Paid checkout not built; paid enroll returns 402.
4. Instructor/admin portals, quizzes, assignments, certificates, notifications, forgot-password, PWA not built yet.
5. Recently-viewed is stored by the API but not shown yet. Reviews can be posted via API but there is no form yet.
6. Dashboard bundle is large (Recharts, ~110 kB gzip); acceptable for now.
7. `npm audit` was clean on 2026-12-12; re-run before each release.
