# QA Data Studio

Internal web app for generating test data (unique PANs with per-user history and notes, Major/Minor DOB, synthetic 10-digit Indian mobile numbers, emails, and 16-digit bank accounts).

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill in `.env.local` with your public Supabase keys:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_or_anon_key_here
```

Run the SQL files in `supabase/migrations/` in your Supabase SQL Editor once to create the table, RLS policies, and RPC function.

## Scripts

- `npm run dev` — start local dev server
- `npm test` — run unit tests
- `npm run build` — type-check and build to `dist/`

## Deploy (Netlify / Vercel)

- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`
