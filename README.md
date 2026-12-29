# PlacementPilot

**Your AI-Powered Placement Preparation Partner** — a SaaS platform to help engineering students prepare for campus placements.

## Current status: Day 3 (aptitude practice module)

- React + Vite + Tailwind CSS v4 + Lucide React + React Router
- Landing page: navbar, hero, 6 feature cards, clearly labeled demo dashboard preview, Free/Pro pricing, footer
- **Student accounts with Supabase Auth**: email signup, login, logout, session persistence
- **Student profiles**: `public.profiles` table with Row Level Security (students can only read/update their own row) and an automatic profile-creation trigger on signup
- **Aptitude Practice**: 50 original quantitative questions across 10 placement topics (5 per topic: 2 easy, 2 medium, 1 hard) with step-by-step explanations and a balanced answer key
  - Build a set by topic, difficulty, and length (5 / 10 / 15 questions), shuffled and timed
  - Quiz UI with previous/next, a clickable question map, and a warning before submitting with unanswered questions
  - Instant scoring with a result page, topic breakdown, and full answer review with explanations
  - Every completed attempt is saved to `public.aptitude_attempts` (score, answers, duration)
- **Progress dashboard** (`/progress`): real stats, attempt history, and topic-wise accuracy from saved attempts
- **Live dashboard stats**: questions attempted, sessions, average score, best score, and preparation streak
- Protected routes: `/dashboard`, `/profile`, `/aptitude`, `/aptitude/practice`, `/aptitude/attempts/:id`, and `/progress` require login; signed-out visitors are redirected to `/login` and returned after signing in
- Placeholder routes remain for upcoming modules (DSA, mock tests, mock interviews, etc.) — no fake payments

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

3. Database setup: run the migrations in order in the Supabase SQL Editor (or with `psql`/`supabase db push`):
   - `supabase/migrations/0001_create_profiles.sql` — profiles table, RLS, signup trigger
   - `supabase/migrations/0002_aptitude_module.sql` — question bank (50 questions), attempts table, RLS, answer-key balancing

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
  lib/          supabase.js (client), authErrors.js (friendly error messages),
                aptitude.js (question bank queries, attempts, stats helpers)
  pages/        Home, Login, Signup, Dashboard, Profile, PlaceholderPage,
                Aptitude, AptitudePractice, AttemptReview, Progress
  App.jsx       routes (auth and feature pages are lazy-loaded)
supabase/
  migrations/   0001_create_profiles.sql, 0002_aptitude_module.sql
```

## Auth & data notes

- **Email confirmation is currently disabled** in Supabase (Authentication → Sign In / Providers → Email) so students can sign up and start immediately during early testing. Supabase's built-in email sender is rate-limited; before public launch, configure a custom SMTP provider and re-enable "Confirm email". The signup page already handles the "Check your inbox" state when confirmation is on.
- **Row Level Security** is enabled on every table:
  - `profiles`: select/insert/update limited to `auth.uid() = id`
  - `questions`: logged-in students can read active questions only; anonymous visitors have no privileges
  - `aptitude_attempts`: select/insert limited to the owner (`auth.uid() = user_id`); no update or delete policies, so saved attempts cannot be altered from the client
- `aptitude_attempts.answers` stores a snapshot per question: `question_id`, `topic`, `difficulty`, `selected_option`, `correct_option`, and `is_correct`. This keeps past results stable even if the question bank is edited later.
- The practice module is self-paced, not proctored: correct answers and explanations are sent to the browser with each question so the result page works offline of grading. Do not reuse this table as-is for graded exams.
- Before deploying, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel and add the production URL to Supabase Auth → URL Configuration.

## Roadmap

1. Day 1: Project setup + landing page ✅
2. Day 2: Supabase Auth, student profiles, protected dashboard ✅
3. Day 3: Aptitude Practice (50 questions, quiz UI, scoring, explanations), saved attempts, attempt review, progress dashboard, live dashboard stats ✅
4. Next: Deploy to Vercel, test with 20–30 students, and expand the question bank / add timed mock tests
5. Later: DSA preparation, mock interviews, personalized study plans, and the Pro plan
