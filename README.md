# AeroSuite — Flight Management Web App

AeroSuite is a premium airline booking management platform built with Next.js 14 App Router, TypeScript, Tailwind CSS, Supabase, Zustand, and Framer Motion.

This repository includes:
- user-facing booking experience
- flight search integration with Supabase
- booking persistence
- admin login and management dashboard
- users, flights, bookings, airports, and airlines support

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example env file:

```bash
cp .env.local.example .env.local
```

Then set the following values in `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
DATABASE_URL=postgres://username:password@db.your-project.supabase.co:5432/postgres
SUPABASE_DB_URL=postgres://username:password@db.your-project.supabase.co:5432/postgres
```

> `DATABASE_URL` and `SUPABASE_DB_URL` are used for migrations and seed scripts. `SUPABASE_SERVICE_ROLE_KEY` is required to create the demo admin auth account automatically.

### 3. Run the app locally

```bash
npm run dev
```

Open `http://127.0.0.1:3000` in your browser.

## Database setup

Use the helper scripts to create tables and seed demo data:

```bash
npm run db:migrate
npm run db:seed
```

Or run both together:

```bash
npm run db:setup
```

## Admin access

1. Sign up via `/auth/signup`.
2. In Supabase `users` table, set the new user record `role` field to `admin`.
3. Visit `/admin/login` and sign in with the admin credentials.

## Available routes

- `/` — homepage
- `/auth/login` — user login
- `/auth/signup` — user signup
- `/dashboard` — user dashboard
- `/admin/login` — admin login
- `/admin` — admin dashboard

## GitHub and Vercel deployment

### GitHub

1. Initialize Git if needed:

```bash
git init
```

2. Add files and commit:

```bash
git add .
git commit -m "Initial AeroSuite booking platform"
```

3. Push to GitHub:

```bash
git remote add origin https://github.com/<your-org>/<your-repo>.git
git push -u origin main
```

### Vercel

1. Import the repository into Vercel.
2. Set environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Vercel will detect Next.js automatically and deploy the site.

## Project structure

- `app/` — Next.js pages and layouts
- `components/` — UI components and screens
- `context/` — auth context for user session handling
- `lib/` — Supabase client and database helpers
- `scripts/` — database migration and seed scripts
- `supabase/migrations/` — SQL schema definitions

## Notes

- Build command: `npm run build`
- Dev server: `npm run dev`
- CI build is configured in `.github/workflows/ci.yml`
- `.env.local` is ignored via `.gitignore`
