# Gatherly

**An event discovery and booking platform for attendees and organizers.**

Gatherly brings event discovery, ticket reservations, and event management into one focused experience. Browse upcoming events, reserve your spot, and manage everything from ticket availability to attendee lists — with a dedicated workspace for organizers.

**[Live Application](https://gatherly-xi-eight.vercel.app/)** · **[Source Code](https://github.com/HubertSleszynski/gatherly)**

> **Try it without signing up:** Open the [live application](https://gatherly-xi-eight.vercel.app/auth) and choose **Try attendee demo** to explore bookings, or **Try organizer demo** to explore the event management dashboard. Both accounts are prepopulated with sample data. The demo accounts are shared between visitors.


## Screenshots

A look at Gatherly's event discovery, ticket booking, and organizer tools. The screenshots use demo data; you can try the features yourself in the [live application](https://gatherly-xi-eight.vercel.app/). Click any image to open the full-page screenshot.

### Home page

Discover featured experiences, explore event categories, and find inspiration for your next outing.

[![Gatherly home page with hero section and featured experiences](docs/screenshots/home.webp)](docs/screenshots/full/home.webp)

### Explore events

Search upcoming events and filter by category, city, or ticket price.

[![Gatherly event discovery page with search filters and upcoming event cards](docs/screenshots/explore.webp)](docs/screenshots/full/explore.webp)

### Event details and booking

Review a venue, date, ticket price, and availability before making a reservation.

[![Gatherly event details page showing a technology summit and ticket booking panel](docs/screenshots/event-details.webp)](docs/screenshots/full/event-details.webp)

### My tickets

Keep reservations in one place, view booking status, and cancel a reservation before the event starts.

[![Gatherly My Tickets page with a confirmed event reservation](docs/screenshots/my-tickets.webp)](docs/screenshots/full/my-tickets.webp)

### Organizer dashboard

Monitor bookings and ticket availability, edit your events, and open attendee lists.

[![Gatherly organizer dashboard with event statistics and management actions](docs/screenshots/organizer-dashboard.webp)](docs/screenshots/full/organizer-dashboard.webp)

### Create an event

Set event details, location, capacity, ticket price, and publication status from one editor.

[![Gatherly organizer form for creating an event](docs/screenshots/create-event.webp)](docs/screenshots/full/create-event.webp)

See also a [full-page example of a published custom event](docs/screenshots/full/published-event.webp).

## Features

- **Event discovery** — explore upcoming events, search by keywords, filter by category, city, and ticket price, and sort results by date, creation time, or price.
- **Event details** — view descriptions, venues, schedules, ticket prices, and remaining availability.
- **Ticket reservations** — reserve 1–6 places in a single booking, review reservations in **My Tickets**, and cancel before an event starts.
- **Concurrency-safe booking** — update available seats atomically inside a PostgreSQL transaction to prevent overselling when multiple people book simultaneously.
- **Organizer dashboard** — create and manage events, track reservations, monitor ticket availability, and view booking statistics.
- **Event publishing** — create drafts, edit event details, publish events, and manage capacity and ticket prices.
- **Attendee management** — view reservations for your events and export attendee data as CSV, with access restricted to the event owner.
- **Authentication and roles** — create an account, sign in, and use attendee or organizer permissions with signed sessions stored in HttpOnly cookies.
- **One-click demos** — explore attendee and organizer views without registration, using seeded sample data.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript, CSS, Lucide icons |
| Backend | Next.js Route Handlers, Node.js, TypeScript, Zod |
| Database | PostgreSQL 16, Prisma ORM 6 |
| Authentication | bcrypt password hashing, signed JWT sessions, HttpOnly cookies |
| Deployment | Vercel (application and API), Neon (PostgreSQL) |
| Development & Testing | npm, Docker Compose, Node.js test runner, TypeScript |

## Architecture

```text
Browser
   |
   v
Next.js App Router (Vercel)
   |-- React UI and server-rendered pages
   |
   `-- /api/* Route Handlers
           |
           v
       Business logic + Zod validation
           |
           v
       Prisma ORM
           |
           v
       Neon PostgreSQL
```

Gatherly is deployed as **one Next.js application**. Pages and API routes run within the same Vercel project, while Neon hosts the PostgreSQL database. The API enforces authentication, authorization, event ownership, and ticket availability. Reservations and cancellations use database transactions to keep booking records and seat counts consistent.

## Getting Started

### Requirements

- Node.js 22 or later and npm
- Docker Desktop or Docker Engine with Docker Compose (for local PostgreSQL)

### Local setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/HubertSleszynski/gatherly.git
   cd gatherly
   npm ci
   ```

2. Create the local environment file:

   ```bash
   cp .env.example .env
   ```

   Generate a random secret and set it as `AUTH_SECRET` inside `.env`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Start PostgreSQL and prepare the database:

   ```bash
   docker compose up -d
   npm run db:deploy
   npm run db:seed
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

Open **http://localhost:3000** to explore the application.

> **Windows / Git Bash:** If `npm` does not resolve correctly, use `npm.cmd` (for example, `npm.cmd run dev`). The Docker database is exposed on port **5434** to avoid conflict with other local projects. Never commit `.env`, `.env.neon`, or database credentials.

### Demo accounts

The seed command creates two accounts accessible through buttons on the sign-in page:

| Account | Sign-in option | What you can explore |
| --- | --- | --- |
| Attendee | **Try attendee demo** | Event reservations and My Tickets |
| Organizer | **Try organizer demo** | Event dashboard, statistics, and attendee lists |

The organizer demo includes 12 sample events. For safety, these seeded events cannot be edited from the shared demo account; demo visitors can create and edit a limited number of shared **drafts**. To create and publish your own events, register a separate account and activate the organizer role.

## Testing

```bash
npm run typecheck
npm test
npm run build
```

The default test suite covers formatting and date utilities. A separate PostgreSQL integration test (`tests/booking.db.test.ts`) checks concurrent attempts to reserve the last seat and ensures that cancelling a reservation returns its seats only once. It requires an **isolated test database** and is not included in the default `npm test` command. Never run this integration test against the live Neon database.

## Project Structure

```text
app/                    Next.js pages, layouts, and API routes
app/api/                Authentication, bookings, organizer actions, health check
app/events/             Event discovery and event details
app/bookings/           Attendee reservations
app/organizer/          Organizer dashboard, event editor, attendee lists
components/             Shared UI and interactive forms
lib/                    Authentication, booking logic, validation, Prisma client
prisma/                 Database schema, migrations, and demo seed
tests/                  Unit and optional database integration tests
docker-compose.yml      Local PostgreSQL service
```

## Deployment

The live application is deployed using a **single Vercel project** connected to this GitHub repository, with **PostgreSQL hosted on Neon**.

| Service | Configuration |
| --- | --- |
| Next.js application | Vercel, repository root (`./`) |
| Database | Neon PostgreSQL |
| `DATABASE_URL` | Neon pooled PostgreSQL connection string |
| `DIRECT_URL` | Neon direct PostgreSQL connection string, used for migrations |
| `AUTH_SECRET` | Random secret of at least 32 characters |

Database migrations and demo seeding are applied **separately**, before deploying application changes that depend on them. They are not run automatically during every Vercel build. Environment variables are stored in the hosting dashboard, never in the repository.

A successful database health check is available at **[/api/health](https://gatherly-xi-eight.vercel.app/api/health)**.

## Notes

Gatherly is a **portfolio demonstration**, not a real-world ticketing business. Event listings are fictional, prices and booking totals are simulated, and **no real payments or tickets are issued**. Demo accounts are shared and should never contain sensitive information. The application is not intended for collecting real customer data without additional security and operational safeguards.

The booking system demonstrates atomic database updates and transactions, but a commercial release would also require features such as payment processing, email verification, password recovery, durable rate limiting, monitoring, and further security testing.

## Author

**Hubert Śleszyński** — Full Stack Developer

[Portfolio](https://hrs-dev.netlify.app/) · [LinkedIn](https://www.linkedin.com/in/hubertsleszynski/) · [GitHub](https://github.com/HubertSleszynski)
