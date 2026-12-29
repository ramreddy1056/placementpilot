# PlacementPilot

**Your AI-Powered Placement Preparation Partner** — a SaaS platform to help engineering students prepare for campus placements.

## Current status: Day 2 (authentication)

- React + Vite + Tailwind CSS v4 + Lucide React + React Router
- Landing page: navbar, hero, 6 feature cards, clearly labeled demo dashboard preview, Free/Pro pricing, footer
- **Student accounts with Supabase Auth**: email signup, login, logout, session persistence
- **Student profiles**: `public.profiles` table with Row Level Security (students can only read/update their own row) and an automatic profile-creation trigger on signup
- Protected routes: `/dashboard` and `/profile` require login; signed-out visitors are redirected to `/login` and returned after signing in
- Placeholder routes remain for upcoming modules (aptitude, DSA, mock tests, etc.) — no fake payments

## Run locally

1. Create `.env.local` in the project root:

   ```env
   VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-publishable-or-anon-key>
   ```

   `.env.local` is git-ignored — never commit real keys.

2. Install and start:

   ```powershell
   npm install
   npm run dev
   ```

3. Database setup: run `supabase/migrations/0001_create_profiles.sql` in the Supabase SQL Editor (or with `psql`/`supabase db push`).

```powershell
npm run build    # production build in dist/
npm run lint     # oxlint check
```

## Project structure

```
src/
  components/   Button, Logo, Navbar, Footer, Layout, DashboardPreview,
                AuthShell, FormField, ProtectedRoute
  context/      AuthContext.jsx (AuthProvider), authContext.js (useAuth hook)
  lib/          supabase.js (client), authErrors.js (friendly error messages)
  pages/        Home, Login, Signup, Dashboard, Profile, PlaceholderPage
  App.jsx       routes (auth pages are lazy-loaded)
supabase/
  migrations/   0001_create_profiles.sql
```

## Auth notes

- **Email confirmation is currently disabled** in Supabase (Authentication → Sign In / Providers → Email) so students can sign up and start immediately during early testing. Supabase's built-in email sender is rate-limited; before public launch, configure a custom SMTP provider and re-enable "Confirm email". The signup page already handles the "Check your inbox" state when confirmation is on.
- The `profiles` table has RLS enabled with select/insert/update policies limited to `auth.uid() = id`; anonymous visitors have no table privileges.
- Before deploying, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel and add the production URL to Supabase Auth → URL Configuration.

## Roadmap

1. Day 1: Project setup + landing page ✅
2. Day 2: Supabase Auth, student profiles, protected dashboard ✅
3. Next: Aptitude practice module + 50 original questions
4. Then: Stored results + progress dashboard
5. Launch: Test, deploy to Vercel, share with 20–30 students
