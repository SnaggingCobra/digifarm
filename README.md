# DigiFarm

DigiFarm is a farm management application built with Next.js, React, TypeScript, and Supabase. Farmers can manage their farm profile, crop records, farm expenses, harvest quantities, sales revenue, and a short farm-task notebook. Each farmer's private records are protected by Supabase Row Level Security.

## Requirements

- Node.js compatible with the installed Next.js 16 release
- A Supabase project with the migrations in `supabase/migrations/` applied

## Local setup

Install dependencies and create `.env.local` with the Supabase project URL and a public client key:

```text
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

`NEXT_PUBLIC_SUPABASE_ANON_KEY` is also supported for projects still using the legacy anon key. Never put a service-role or secret key in a `NEXT_PUBLIC_` variable.

The dashboard's seven-day forecast asks for browser location permission only after the farmer selects **Use my location**. Coordinates are sent to Open-Meteo for the forecast and are not saved to the farm profile. Local development uses Open-Meteo's free API for evaluation. For production, set the server-only `OPEN_METEO_API_KEY` to an Open-Meteo key with a commercial-use license. The API key must never use a `NEXT_PUBLIC_` prefix.

Then start the application:

```bash
npm install
npm run dev
```

## Database

Apply every migration in `supabase/migrations/` to the linked Supabase project in timestamp order. Do not reset a project containing farmer data. The migrations create farmer profiles, crops, expenses, harvests, and sales with owner-scoped RLS policies. The latest migrations cascade deletes to related farm records and add a per-user farm-record reset action in Settings; the reset preserves the user's login and profile.

Authentication email confirmation and password recovery require the Supabase Auth email settings and redirect URLs to include the local application origin.

## Checks

```bash
npm run lint
npm run build
```

The focused utility tests can be run with a Node.js version that supports TypeScript type stripping:

```bash
node --experimental-strip-types --test src/utils/supabase/auth.test.mjs
```

Harvest quantities and sales revenue are managed on the Harvests page.