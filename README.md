# DigiFarm

DigiFarm is a farm management website for keeping everyday farm records in one
place. Farmers can track crops, expenses, harvests and sales, supplies, farm
equipment, and upcoming tasks.

## What it can do

- Keep a farm profile and crop records, including planting and expected harvest
  dates.
- Record expenses and connect them to a crop when useful.
- Track harvest quantities and sales. The inventory page shows unsold produce
  based on harvests minus recorded sales.
- Record supply purchases and usage, see current stock, and flag supplies at or
  below a chosen reorder level.
- Keep durable equipment such as tractors and tools in a separate farm-assets
  list, with purchase date and cost.
- Plan notebook tasks and view upcoming crop and task dates alongside a
  seven-day weather forecast.
- Review farm performance and download a JSON backup of farm records.

## Built with

- Next.js 16 and React 19
- TypeScript
- Supabase Auth and Postgres
- Supabase Row Level Security (RLS) for user-owned farm records
- Open-Meteo for weather forecasts

## Run it locally

You will need Node.js, npm, and a Supabase project.

1. Install the project dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root and add your Supabase project URL
   and publishable key:

   ```text
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

   Projects that still use the legacy anon key can set
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead. Do not put a Supabase service-role
   or secret key in a `NEXT_PUBLIC_` variable.

3. Apply the SQL migrations in `supabase/migrations/` to your Supabase
   database, in filename order. Back up any database with real farm records
   before applying schema changes. The asset-tracking migration adds fields
   used by the Farm Assets section.

4. In Supabase Auth settings, configure the site URL and redirect URLs to
   include the address you use locally (usually `http://localhost:3000`).

5. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Weather setup

The dashboard asks the browser for location access when the calendar loads.
The browser may prompt the farmer to allow or deny it. Coordinates are used to
request a forecast and are not saved to the farm profile.

Local development uses the public Open-Meteo endpoint. For production, set
`OPEN_METEO_API_KEY` on the server to an Open-Meteo key with the appropriate
commercial-use license. Keep it server-side; never add a `NEXT_PUBLIC_` prefix.

## Useful commands

```bash
npm run dev       # Start the local development server
npm run lint      # Run ESLint
npx tsc --noEmit  # Check TypeScript types
npm run build     # Create a production build
npm start         # Run the production build locally
```

The auth utility test can be run on a Node.js version that supports TypeScript
type stripping:

```bash
node --experimental-strip-types --test src/utils/supabase/auth.test.mjs
```

## A few implementation details

- Database access uses the signed-in Supabase session. RLS policies scope farm
  data to its owner instead of relying only on the UI to hide other users'
  records.
- Supply stock is recorded as transactions. Database triggers apply those
  purchases and usage to current stock and prevent usage from taking stock
  below zero.
- Harvested produce is shown separately from farm supplies. Available produce
  is calculated from harvest quantities less linked sales, so it stays
  connected to the harvest and sales records.
- The farm-record reset requires typing `DELETE`. It clears crops, expenses,
  harvests, sales, inventory, and notebook tasks while keeping the account and
  farm profile.

## AI usage

AI tools were used as a development aid for selected coding, debugging, and
documentation work. Suggestions were reviewed and checked with the project's
lint, type-check, or build commands where applicable. DigiFarm does not use AI
to make farming, financial, or crop-management decisions for its users.
