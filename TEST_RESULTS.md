# Test Results (real runs, 2026-12-12, sandbox: Node 22, MongoDB 8.3.7 local, Mongoose 9)
| Check | Command | Result |
|---|---|---|
| Server unit + security + integration | `TEST_MONGODB_URI=... npm test` (server) | 13 tests, 13 pass, 0 fail, 0 skipped |
| Client production build | `npm run build` (client) | built successfully |
| Dependency audit | `npm audit` (server and client) | 0 vulnerabilities each |
| Live smoke test (curl) | seeded DB, API on :5000, Vite proxy on :5173 | catalogue via proxy OK; POST from non-allowlisted origin → 403; login with allowed origin → 200; paid enroll → 402; free enroll → 201; progress PUT → 200; dashboard returns streak, week, recommendations |

**Bug found by tests:** Mongoose 9 `pre('save')` hooks do not receive `next` → registration crashed. Fixed in User and Course models.

**Covered:** progress thresholds, percent math, streaks, input clamping, registration schema (admin rejected, password rules), origin guard, operator sanitizer, register → enroll gate → progress persistence, anonymous access denied.
**Not covered yet:** ownership checks for instructor routes (not built), quizzes, payments, certificates, browser/UI tests, accessibility audit, responsive checks. Nothing here was verified in a real browser.
