# Handover
**State:** v1 Foundation complete and runnable. Server tests 13/13 pass against a real MongoDB; client production build succeeds. The UI has NOT been viewed in a real browser yet (no browser in the build sandbox). Do that first.

**Latest completed task:** learning room + dashboard.
**Exact next task:** open the app in a browser, fix any visual/runtime issues, verify each seeded YouTube video actually plays (see KNOWN_ISSUES), then start v2: instructor course builder (`server/src/routes/instructor.js` with ownership checks, `client/src/pages/instructor/*`).

## Run
```powershell
cd server; copy .env.example .env   # fill MONGODB_URI (Atlas) and JWT_SECRET (32+ chars)
npm install; npm run seed; npm run dev
# new terminal
cd client; npm install; npm run dev   # http://localhost:5173
```
Demo logins (after seed, password = SEED_DEMO_PASSWORD, default `Demo@12345`): student@learnsphere.demo, aarav@learnsphere.demo (instructor), admin@learnsphere.demo.
Tests: `cd server; npm test` (set `TEST_MONGODB_URI` to a disposable DB to include the integration test).
LAN testing: set `VITE_LAN=true` in client/.env and add `http://<your-ip>:5173` to `ALLOWED_ORIGINS` in server/.env.

## Gotchas
- Mongoose 9: pre hooks must not use `next`.
- Never use `pkill -f` patterns that match your own command line in the sandbox.
- Paid enrollment intentionally returns 402 until Razorpay lands.
