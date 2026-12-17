# Handover
**State:** Backend security & integrity upgrades applied with the original frontend UI preserved.
- **Server Tests (`npm --prefix server test`):** `21` total — `20 pass`, `1 skip` (`api integration`, requires `TEST_MONGODB_URI`), `0 fail`.
- **Client Build (`npm --prefix client run build`):** `vite build` succeeds cleanly.

## Run
```powershell
cd learnsphere\server
copy .env.example .env   # set MONGODB_URI + JWT_SECRET (32+ chars), or ALLOW_INMEMORY_DB=true for dev
npm install
npm run dev
# new terminal
cd learnsphere\client
npm install
npm run dev   # http://localhost:5173
```

## Security & Backend Hardening Notes
- Added `server/.local_db/` and `server/uploads/private/` to `.gitignore`; removed `server/.local_db/` from Git index (`git rm -r --cached`).
- Gated in-memory MongoDB fallback behind explicit `ALLOW_INMEMORY_DB=true` (non-production).
- Protected private resumes & instructor certificates under `uploads/private/` behind authenticated `/api/files/private/:folder/:filename`.
- Disabled simulated paid checkout/subscription bypasses (`402` for non-free plans/courses until a payment gateway webhook is configured).
- Replaced fabricated monthly admin charts with real MongoDB aggregations, added `/api/admin/system-status`, paginated `/api/admin/users`, `/api/admin/audit-logs`, `/api/admin/reports/csv`, and non-destructive course archiving.
- Enforced server-side test-case verification on `POST /api/activity/dsa-solve` and labeled Wandbox Java accurately as `Java (OpenJDK 22)`.
