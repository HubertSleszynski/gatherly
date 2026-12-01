# ✳ Gatherly — Event discovery & booking platform

**Gatherly** is a polished full-stack portfolio project for discovering events, booking tickets and running events as an organizer. Built as a single Next.js app with API routes, Prisma and PostgreSQL. No paid infrastructure is required for a personal demo within free-tier limits.

> **Demo only:** Event prices and reservations are simulated. No actual tickets are sold and no payments are processed. Do not deploy this as a production ticketing service without a security, abuse-prevention and operational review.

## What is inside?

- Editorial responsive landing page and mobile layouts.
- Discover page with server-side text search, category, city, price and sorting filters.
- Event details with price, live ticket availability, dates and venue.
- Register, sign in/out, signed HTTP-only cookie sessions and attendee/organizer roles.
- One-click attendee and organizer demo accounts (seed first).
- Reserve 1–6 tickets and see bookings in **My tickets**.
- Cancel reservations before the event; seats are automatically returned.
- Organizer dashboard with event overview, reserved tickets and booking totals.
- Event creation, editing and draft deletion, draft/published statuses, cover image selection.
- Organizer attendee list accessible directly from the dashboard, with reservation status and CSV export (owner-only, spreadsheet injection protected).
- PostgreSQL transaction-safe ticket counter with conditional updates to prevent overselling.
- Database migrations, sample seed data, Docker Compose and integration tests.

## Tech stack

Next.js 15 App Router · React 19 · TypeScript · Prisma 6 · PostgreSQL 16 · Zod · bcryptjs · jose · Lucide icons · CSS · Docker · Vercel · Neon.

A **single Vercel project** hosts both the UI and `/api` routes. Neon hosts PostgreSQL. No extra Express server or paid hosting required.

## Requirements

- Node.js **22 LTS** (recommended) and npm.
- Docker Desktop for local PostgreSQL, **or** a Neon PostgreSQL connection string.
- Git Bash on Windows for the commands below.

## Local installation — Git Bash / Windows

1. Extract the ZIP to a new folder (e.g. `C:/dev/gatherly`) and open Git Bash in that folder.
2. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

3. Generate a secure secret, copy the printed value, then **replace** the placeholder value of `AUTH_SECRET` in `.env`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Start the local PostgreSQL database (ensure Docker Desktop is running):

   ```bash
   docker compose up -d
   ```

5. Install dependencies, apply initial database migration, insert demo content and start Next.js:

   ```bash
   npm.cmd install
   npm.cmd run db:deploy
   npm.cmd run db:seed
   npm.cmd run dev
   ```

6. Open **http://localhost:3000**.

**To avoid a clash with ProjectFlow**, Gatherly uses **host port 5434** (container port 5432). If 5434 is occupied too, change the `5434:5432` mapping in `docker-compose.yml` and update `.env`.

**If you do not want Docker:** set `DATABASE_URL` and `DIRECT_URL` in `.env` using a newly created Neon database (see deployment section). Then skip `docker compose up -d`.

### Demo accounts

Seed creates two users, selectable with **Try attendee demo** / **Try organizer demo** buttons on the login page. No password needs to be shared.

- Attendee: `demo.attendee@gatherly.dev` — prepopulated sample bookings.
- Organizer: `demo.organizer@gatherly.dev` — 12 published sample events.

The organizer demo is intentionally constrained: seeded events cannot be edited, and demo users can create/edit a maximum of eight **draft** events. These drafts are shared across visitors. Register your own account and choose **Become an organizer** to create and publish your own events.

**Important:** The demo endpoints are intentionally public. Do not store sensitive information in seeded demo accounts.

## Useful commands

```bash
npm.cmd run dev            # local development
npm.cmd run typecheck      # TypeScript check (after install)
npm.cmd run build          # Prisma Client generation + Next.js production build
npm.cmd run start          # production-mode server
npm.cmd run db:deploy      # apply already committed migrations
npm.cmd run db:migrate     # create new migrations when schema changes
npm.cmd run db:seed        # idempotent sample seed
npm.cmd run db:studio      # browser DB viewer
npm.cmd test               # fast pure-unit tests
```

### Concurrency integration test

A dedicated test (`tests/booking.db.test.ts`) launches **two concurrent requests for the final ticket**, expects one success and one failure, and checks that concurrent cancellations restore the ticket only once. It is **skipped** unless an isolated `TEST_DATABASE_URL` database name contains `test`.

Create a separate empty database called `gatherly_test`, apply migrations to it first, and run:

```bash
TEST_DATABASE_URL="postgresql://gatherly:gatherly@localhost:5434/gatherly_test?schema=public" npm.cmd run test:db
```

For migrations against this isolated test database, temporarily point `DATABASE_URL` / `DIRECT_URL` at that database, run `npm.cmd run db:deploy`, then restore the normal values. **Never point the concurrency test at a production database.**

## Free deployment — GitHub + Vercel + Neon

**Polska instrukcja krok po kroku (rekomendowana): [`DEPLOY-PL.md`](DEPLOY-PL.md).** Korzysta z oddzielnego `.env.neon`, więc nie nadpisuje lokalnych danych Dockera. Wykonaj `npm.cmd run db:deploy:neon` oraz `npm.cmd run db:seed:neon`, zanim uruchomisz projekt na Vercelu.

This follows the same concept as ProjectFlow, but **only one Vercel deployment** is required.

### 1. Neon

1. Create a free Neon account and a **new project/database for Gatherly**.
2. Open **Connection Details** and copy the **pooled** connection string for runtime. In Neon it normally includes `-pooler` in its hostname. Set this as `DATABASE_URL`.
3. Copy the **direct/non-pooled** connection string for migrations. Set this as `DIRECT_URL`.
4. Keep the `?sslmode=require` options Neon supplies. Never commit these URLs.

From your local PC, temporarily update `.env` to your Neon strings, then run:

```bash
npm.cmd run db:deploy
npm.cmd run db:seed
```

> Seeding via `npm run db:seed` is deliberately a **manual operation**, never a Vercel build step; it creates demo accounts and events.

### 2. GitHub

Create a new, **empty** repository named `gatherly`, then:

```bash
git init
git add .
git commit -m "feat: build Gatherly event platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/gatherly.git
git push -u origin main
```

`.env` and other secrets are ignored by Git. Replace `YOUR_USERNAME`.

### 3. Vercel

1. **Add New Project** → Import your GitHub `gatherly` repo.
2. Framework: **Next.js**. Root directory: repository root.
3. Build command: `npm run build` (the default install step runs `postinstall` → `prisma generate`).
4. Add environment variables in Vercel Project Settings → Environment Variables:

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Neon **pooled** URL |
   | `DIRECT_URL` | Neon **direct** URL |
   | `AUTH_SECRET` | New randomly generated secret, 32+ characters |

5. Deploy and open your generated `*.vercel.app` URL.
6. Verify `/api/health` returns `{ "status": "ok", "database": "connected" }`, then try the attendee and organizer demo buttons.

**Do not run migrations from every Vercel build.** Apply migrations once from your local machine or a separate controlled CI job before deploying schema-dependent application changes.

Vercel **Hobby** is intended for personal/non-commercial use and has usage limits. Neon **Free** also has storage/compute and throughput limits. A personal portfolio demo should normally fit, but check the current official plan conditions before publishing.

Documentation: [Neon + Prisma](https://neon.com/docs/guides/prisma) · [Next.js Route Handlers](https://nextjs.org/docs/app/building-your-application/routing/route-handlers) · [Vercel Hobby](https://vercel.com/docs/plans/hobby).

## Structure

```text
app/
  api/auth/             # register, login, logout, one-click demos
  api/bookings/         # reserve tickets and cancel
  api/organizer/        # organizer activation, create/edit events
  auth/                 # login / register
  bookings/             # My tickets
  events/               # discovery + detail page
  organizer/            # dashboard + event editor
  how-it-works/         # product explanation
components/             # UI, cards, booking, auth and organizer forms
lib/                    # Prisma singleton, session, booking logic, validation
prisma/
  migrations/           # versioned SQL migration
  schema.prisma
  seed.ts               # 12 demo events, 2 demo accounts
 tests/                 # formatting + optional DB race test
```

## Security and scope notes

- Auth uses password hashing (bcrypt), signed JWT in HTTP-only secure cookies, SameSite=Lax and server-side role/ownership verification. API writes check request Origin.
- Organizer event capacity cannot be lowered beneath existing reservations. Published events must begin in the future.
- The seat counter is changed **atomically** via a conditional SQL update inside a transaction with booking creation; cancellation is also transactional and one-time.
- Booking payment totals are snapshotted at booking time. Changing the event price does not alter old reservations.
- A real paid event platform still needs email verification, reset/recovery flows, audit logs, durable rate limiting, moderation, proper payment provider integration, payment webhooks, refund policy, and operational monitoring.
- Photos are remotely loaded from Unsplash; if a client blocks external images, colorful fallback backgrounds remain.
- Fonts are requested from Google Fonts with system font fallbacks. Hosting is not required to preview the source code, but a running database is needed to render application pages.

## License / purpose

An independent educational portfolio project. **Not affiliated with Shopify, Vercel, Neon or any ticketing company.** Example event names, people and venues are illustrative. External photos remain subject to their respective providers' licenses.
