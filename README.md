# KABADDI PRO — Broadcast Tournament Platform

React (Vite) front end + Node/Express API + Neon PostgreSQL, deployed on Vercel.
The UI follows the supplied design in `design/kabaddi_pro_broadcast_tournament_platform.html`.

There is **no mock or seed data**. Every screen reads from your database and shows an empty state until you add records in the Admin dashboard.

## Stack

- `src/` — React 18, React Router, Tailwind CSS 3, Chart.js
- `server/` — Express app (auth, CRUD, validation) using the Neon serverless driver
- `api/index.js` — Vercel serverless entry that exposes the Express app at `/api/*`
- `db/schema.sql` — tables only, no rows

## 1. Environment variables

Copy `.env.example` to `.env` for local work, and add the same four variables in **Vercel → Project → Settings → Environment Variables**.

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Neon connection string (Neon dashboard → Connect) |
| `ADMIN_USERNAME` | Admin login you choose |
| `ADMIN_PASSWORD` | Admin password you choose (use a long one) |
| `JWT_SECRET` | Random string, e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

## 2. Create the tables (once)

```bash
npm install
npm run db:migrate
```

Runs `db/schema.sql` against your Neon database. Safe to run again (`IF NOT EXISTS`).

## 3. Run locally

```bash
npm run dev
```

Vite serves the site at http://localhost:5173 and proxies `/api` to the Express server on port 3001.

## 4. Deploy to Vercel

1. Import this GitHub repo in Vercel (framework preset: **Vite**).
2. Add the four environment variables above.
3. Deploy. `vercel.json` sends `/api/*` to the Node function and everything else to the React app.

## User accounts

Visitors can register at `/register` and sign in at `/login`. Accounts live in the `users` table (name, email, scrypt-hashed password); sessions use an httpOnly cookie. Re-run `npm run db:migrate` after pulling this update to create the table.

## Admin

Open `/admin-login` (footer link "Admin") and sign in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`. Add Teams → Players → Tournaments → Matches. Standings, leaderboard, statistics and the live ticker are calculated from what you enter. Public pages refresh every 15 seconds.
