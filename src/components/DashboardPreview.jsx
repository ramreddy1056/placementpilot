import { Activity, CheckCircle2, Clock, Target, TrendingUp, Trophy } from 'lucide-react'

const weeklyActivity = [
  { day: 'Mon', value: 45 },
  { day: 'Tue', value: 70 },
  { day: 'Wed', value: 55 },
  { day: 'Thu', value: 90 },
  { day: 'Fri', value: 65 },
  { day: 'Sat', value: 85 },
  { day: 'Sun', value: 40 },
]

const mockScores = [
  { name: 'Aptitude Mock 01', score: '82%' },
  { name: 'Quantitative Mock 02', score: '88%' },
  { name: 'Full Placement Mock', score: '76%' },
]

export default function DashboardPreview() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-navy-900/90 p-4 shadow-2xl shadow-black/40 sm:p-6">
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-electric-600/20 blur-3xl" />

      <div className="relative mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-600/20 text-electric-400">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Student Dashboard</p>
            <p className="text-xs text-slate-400">Your placement readiness at a glance</p>
          </div>
        </div>
        <span className="rounded-full border border-electric-400/30 bg-electric-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-electric-400">
          Demo data
        </span>
      </div>

      <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-400">Questions solved</p>
            <CheckCircle2 className="h-4 w-4 text-electric-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">248</p>
          <p className="mt-1 text-xs text-emerald-400">+32 this week</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-400">Avg. mock score</p>
            <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">82%</p>
          <p className="mt-1 text-xs text-emerald-400">+6% from last week</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-400">Study time</p>
            <Clock className="h-4 w-4 text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">18.5h</p>
          <p className="mt-1 text-xs text-slate-400">Across 6 sessions</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-400">Readiness</p>
            <Target className="h-4 w-4 text-violet-400" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold text-white"
              style={{ background: 'conic-gradient(#3b82f6 0 72%, rgba(255,255,255,0.1) 72% 100%)' }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900">
                72%
              </span>
            </div>
            <p className="text-xs text-slate-400">On track for campus season</p>
          </div>
        </div>
      </div>

      <div className="relative mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-electric-400" aria-hidden="true" />
            <p className="text-sm font-semibold text-white">Weekly activity</p>
          </div>
          <div className="flex h-28 items-end justify-between gap-2">
            {weeklyActivity.map((item) => (
              <div key={item.day} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-20 w-full items-end rounded-md bg-white/5">
                  <div
                    className="w-full rounded-md bg-gradient-to-t from-electric-600 to-electric-400"
                    style={{ height: `${item.value}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-400">{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-4 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <p className="text-sm font-semibold text-white">Recent mock test scores</p>
          </div>
          <ul className="space-y-3">
            {mockScores.map((mock) => (
              <li key={mock.name} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-300">{mock.name}</span>
                <span className="rounded-md bg-electric-500/15 px-2.5 py-1 font-semibold text-electric-400">
                  {mock.score}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="relative mt-4 text-center text-xs text-slate-500">
        Illustrative demo only — real progress tracking arrives with student accounts.
      </p>
    </div>
  )
}
