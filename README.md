# DigiFarm

![DigiFarm Logo](public/logo.png)

DigiFarm is a practical farm management web app built for farmers in Nepal. Instead of scattering crop dates, fertilizer costs, harvest weights, and market sales across paper notebooks and spreadsheets, you can keep everything in one place—in either **English** or **नेपाली**.

---

## Pages & What Each One Does

> **Note on screenshots:** Drop PNG screenshots into `docs/screenshots/` using the filenames below to display live previews right in this README.

### 1. Entry & Language Switcher (`/`)
The front door of the app. Visitors can switch between **English** and **नेपाली** from the top bar and go straight to **Sign in** (`/login`) or **Create account** (`/signup`).

- Routes: `/` (`src/app/page.tsx`), `/login`, `/signup`, `/register`, `/forgot-password`, `/update-password`
- Screenshot: `docs/screenshots/home.png`

### 2. Dashboard Overview (`/dashboard`)
Your daily home base once signed in. It greets you by name and farm location, pairs your upcoming crop/task dates with a **7-day local weather forecast**, shows five key numbers (Active Crops, Farm Size, Total Expenses, Revenue, and This Month's Spending), and lists recent expenses and crops side by side.

- Screenshot: `docs/screenshots/dashboard.png`

### 3. Crops (`/dashboard/crops`)
Track every crop block on your farm—crop name, variety (e.g., *Srijana Hybrid* tomato or *Sabitri* rice), planted area, planting date, expected harvest date, notes, and current stage (`planned`, `growing`, `ready`, `harvested`).

- Screenshot: `docs/screenshots/crops.png`

### 4. Expenses (`/dashboard/expenses`)
Record day-to-day farm spending across 12 categories (`Seeds`, `Fertilizer`, `Pesticides`, `Labor`, `Irrigation`, `Equipment`, `Transport`, `Land Preparation`, `Animal Feed`, `Electricity`, `Fuel`, `Other`). Each expense can optionally be linked to a specific crop and filtered by category.

- Screenshot: `docs/screenshots/expenses.png`

### 5. Harvests & Sales (`/dashboard/harvests`)
Log each harvest batch with quantity and unit (`kg`, `quintal`, etc.), then record market sales against those harvests with buyer name and unit price. Remaining unsold stock is calculated automatically from harvests minus sales.

- Screenshot: `docs/screenshots/harvests.png`

### 6. Inventory & Farm Assets (`/dashboard/inventory`)
Split into two clear parts:
- **Consumable Supplies** (`Seeds`, `Fertilizers`, `Pesticides`, `Tools`, `Others`): Stock changes are recorded through `purchase`, `usage`, and `adjustment` transactions. Database triggers keep `current_quantity` accurate, prevent negative stock, and flag items at or below their `reorder_level`.
- **Farm Assets** (`Assets`): Durable equipment like mini tillers or tractors, tracked with purchase date and purchase cost.

- Screenshot: `docs/screenshots/inventory.png`

### 7. Analytics (`/dashboard/analytics`)
Compare monthly revenue against expenses with a month-by-month performance chart, net profit/loss indicators, and an expense breakdown by category.

- Screenshot: `docs/screenshots/analytics.png`

### 8. Farm Notebook (`/dashboard/notebook`)
A lightweight checklist for everyday farm chores. Each task supports a due date, priority (`low`, `normal`, `high`), completion toggle, and an optional link to a crop.

- Screenshot: `docs/screenshots/notebook.png`

### 9. DigiFarm AI (`/dashboard/ai-assistant`)
A bilingual (English and Nepali) agronomy assistant powered by Google Gemini (`@google/genai`). Ask about crop diseases, organic compost, irrigation timing, or seasonal planting in Nepal, or click one of the starter prompts to begin.

- Screenshot: `docs/screenshots/ai-assistant.png`

### 10. Settings (`/dashboard/settings`)
- **Language Toggle**: Switch the entire dashboard between **English** and **नेपाली** with one click (saved to your Supabase user metadata and cookie).
- **Farm Profile**: Update your name, phone, farm name, location, farm size, and land unit (`ropani`, `aana`, `bigha`, `kattha`, `dhur`, `hectare`, `acre`).
- **Backup & Reset**: Download a full JSON backup of your farm records, or reset all farm records by typing `DELETE` (keeps your account and profile).

- Screenshot: `docs/screenshots/settings.png`

---

## Tech Stack

- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript & Tailwind CSS v4
- **Backend & Auth**: Supabase Auth & Postgres with Row Level Security (RLS)
- **Weather**: Open-Meteo 7-day forecast API (`/api/weather`)
- **AI Assistant**: Google GenAI SDK (`@google/genai`) via `/api/farm-assistant`

---

## Running Locally

You need **Node.js**, **npm**, a **Supabase** project, and (optionally) a **Gemini API key** for the AI assistant.

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create `.env.local` in the project root:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   GEMINI_API_KEY=your-gemini-api-key
   GEMINI_MODEL=gemini-3.8-flash
   ```

   > Never put a Supabase service-role key or `GEMINI_API_KEY` in a `NEXT_PUBLIC_` variable.

3. **Apply database migrations:**
   Run the SQL files in `supabase/migrations/` in filename order against your Supabase Postgres database.

4. **Configure Supabase Auth URLs:**
   Add `http://localhost:3000` (and `/auth/callback`) to your Supabase Auth Site URL and Redirect URLs.

5. **Start the dev server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

---

## Common Commands

```bash
npm run dev        # Start local development server
npm run lint       # Run ESLint
npx tsc --noEmit   # Run TypeScript type check
npm run build      # Create production build
npm start          # Serve production build locally
```
