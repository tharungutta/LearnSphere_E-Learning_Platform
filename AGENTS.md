# Agent rules
- Stack is fixed: MERN. Server is ESM. Validate input with Zod in `utils/validators.js`; put pure logic in `utils/` with unit tests.
- Every protected route uses `requireAuth` (+ `requireRole`); scope DB queries by owner (`{ _id, user }`), never trust ids alone.
- Responses: `{ success, ...data }` or `{ success:false, message, details? }`.
- UI: use tokens from `client/src/index.css` (bg, raised, sunken, ink, muted, line, accent, signal). No hard-coded colours, no purple gradients, no fake stats. Every list needs loading, empty and error states. Respect reduced motion.
- Never commit `.env`. Never log secrets.
- Record real test output only.
- **Brand & Theme:** Brand as **LearnSphere** using the **Oceanic Glass** frosted palette (`#F0F9FF` Ice Mist, `#0284C7` Ocean Blue, `#0D9488` Seafoam, `#0C4A6E` Deep Navy; zero purple). Keep role-specific headers distinct across Public, Student, Instructor, and Admin workspaces.
- **API & DB Contracts:** Course list endpoints return `{ success, items, total }`; enrollment endpoints accept both MongoDB ObjectIds and course `slug`s. Keep `connectDb()` resilient with automatic `mongodb-memory-server` fallback + auto-seeding if Atlas is network/IP-blocked.
