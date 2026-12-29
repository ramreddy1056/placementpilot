# PlacementPilot

**Your AI-Powered Placement Preparation Partner** — a SaaS platform to help engineering students prepare for campus placements.

## Current status: Day 1 (landing page)

- React + Vite + Tailwind CSS v4 + Lucide React + React Router
- Responsive landing page: navbar, hero, 6 feature cards, clearly labeled demo dashboard preview, Free/Pro pricing, footer
- Placeholder routes for upcoming pages (no fake auth or payments)
- Dark navy + electric blue theme with subtle animations

## Run locally

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

```powershell
npm run build    # production build in dist/
npm run lint     # oxlint check
```

## Project structure

```
src/
  components/   Button, Logo, Navbar, Footer, Layout, DashboardPreview
  pages/        Home, PlaceholderPage
  App.jsx       routes
  index.css     Tailwind import, theme colors, animations
```

## Roadmap

1. Days 1–5: Project setup + landing page ✅
2. Days 6–10: Supabase Auth + student profiles
3. Days 11–17: Aptitude practice module + 50 questions
4. Days 18–23: Stored results + progress dashboard
5. Days 24–30: Testing, deploy to Vercel, share with students
