# Resume prompt (paste into a fresh Claude session with the latest project ZIP)

You are continuing LearnSphere, a MERN e-learning platform for a Frigga Cloud Labs assessment. Extract the ZIP and read, in order: PROJECT_CONTEXT.md, AGENTS.md, HANDOVER.md, DEVELOPMENT_PROGRESS.md, DEVELOPMENT_PLAN.md, TASK_CHECKLIST.md, DESIGN.md, KNOWN_ISSUES.md, TEST_RESULTS.md.
Continue from the "Exact next task" in HANDOVER.md. Do not rebuild finished modules, do not change the stack or the design system without a stated reason, keep MongoDB data compatible, use real data (no mocks), and never claim a test, review or integration that did not actually run.
After each stable milestone: run `cd server && npm test` and `cd client && npm run build`, update HANDOVER.md, DEVELOPMENT_PROGRESS.md, TASK_CHECKLIST.md, CHANGELOG.md, TEST_RESULTS.md, commit, and export a ZIP without node_modules, dist or .env.
Before reaching limits, save everything and refresh HANDOVER.md and this file.
