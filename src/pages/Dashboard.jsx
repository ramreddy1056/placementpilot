import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  Code2,
  Flame,
  ListChecks,
  Loader2,
  LogOut,
  Mic,
  Target,
  Timer,
  TrendingUp,
  UserRound,
} from 'lucide-react'
import Button from '../components/Button.jsx'
import { useAuth } from '../context/authContext.js'
import { fetchAttempts, summarizeAttempts } from '../lib/aptitude.js'

const modules = [
  {
    title: 'Aptitude Practice',
    description: '50 questions across 10 quantitative topics with instant explanations.',
    to: '/aptitude',
    icon: Calculator,
    status: 'Live now',
    cta: 'Practice now',
    featured: true,
  },
  {
    title: 'DSA Preparation',
    description: 'Java and Python coding problems.',
    to: '/dsa',
    icon: Code2,
    status: 'Planned',
  },
  {
    title: 'Mock Tests',
    description: 'Timed placement assessments.',
    to: '/mock-tests',
    icon: Timer,
    status: 'Planned',
  },
  {
    title: 'Mock Interviews',
    description: 'Technical and HR interview practice.',
    to: '/mock-interviews',
    icon: Mic,
    status: 'Planned',
  },
]

export default function Dashboard() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)
  const [attempts, setAttempts] = useState(null)
  const [attemptsError, setAttemptsError] = useState(false)

  useEffect(() => {
    let active = true

    fetchAttempts(100)
      .then((rows) => {
        if (!active) return
        setAttempts(rows)
      })
      .catch((err) => {
        if (!active) return
        console.error('Failed to load attempts:', err)
        setAttempts([])
        setAttemptsError(true)
      })

    return () => {
      active = false
    }
  }, [])

  const summary = useMemo(() => summarizeAttempts(attempts ?? []), [attempts])

  const fullName = profile?.full_name || user?.user_metadata?.full_name || 'Student'
  const firstName = fullName.split(' ')[0]
  const statsLoading = attempts === null

  const stats = [
    {
      label: 'Questions attempted',
      value: statsLoading ? '…' : summary.questionsSolved,
      icon: ListChecks,
    },
    {
      label: 'Practice sessions',
      value: statsLoading ? '…' : summary.sessions,
      icon: Target,
    },
    {
      label: 'Average score',
      value: statsLoading ? '…' : summary.averageScore === null ? '—' : `${summary.averageScore}%`,
      icon: TrendingUp,
    },
    {
      label: 'Preparation streak',
      value: statsLoading ? '…' : `${summary.streak} ${summary.streak === 1 ? 'day' : 'days'}`,
      icon: Flame,
    },
  ]

  const handleSignOut = async () => {
    setSigningOut(true)
    navigate('/', { replace: true })
    try {
      await signOut()
    } catch (err) {
      console.error('Sign out failed:', err)
      setSigningOut(false)
    }
  }

  return (
    <section className="grid-backdrop relative overflow-hidden py-12 sm:py-16">
      <div className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-electric-600/15 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
              Student Dashboard
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Welcome, {firstName} 👋
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              You are signed in as <span className="text-slate-200">{user?.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button to="/profile" variant="secondary" size="sm">
              <UserRound className="h-4 w-4" aria-hidden="true" />
              Profile
            </Button>
            <Button variant="secondary" size="sm" onClick={handleSignOut} disabled={signingOut}>
              {signingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              Logout
            </Button>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium text-slate-400">{stat.label}</p>
                  <Icon className="h-4 w-4 text-electric-400" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-bold text-white">{stat.value}</p>
              </div>
            )
          })}
        </div>

        <p className="mt-3 text-xs text-slate-500">
          {attemptsError
            ? 'We could not refresh your stats right now. Your saved attempts are safe.'
            : summary.sessions > 0
              ? 'These stats update automatically every time you submit an aptitude practice set.'
              : 'No practice sets yet — start your first aptitude set below and your stats will appear here.'}
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <BookOpen className="h-5 w-5 text-electric-400" aria-hidden="true" />
              Preparation modules
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {modules.map((module) => {
                const Icon = module.icon
                return (
                  <Link
                    key={module.title}
                    to={module.to}
                    className={`group rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-500/40 hover:bg-white/[0.05] ${
                      module.featured
                        ? 'border-electric-500/40 bg-electric-500/[0.06]'
                        : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-electric-500/15 text-electric-400">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                          module.featured
                            ? 'border-electric-400/30 bg-electric-500/10 text-electric-300'
                            : 'border-white/10 bg-white/5 text-slate-400'
                        }`}
                      >
                        {module.status}
                      </span>
                    </div>
                    <h3 className="mt-4 font-semibold text-white">{module.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{module.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-electric-400">
                      {module.cta ?? 'Open'}
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <BarChart3 className="h-4 w-4 text-electric-400" aria-hidden="true" />
                Progress analytics
              </h2>
              {summary.sessions > 0 ? (
                <>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-400">Average score</dt>
                      <dd className="font-semibold text-white">{summary.averageScore}%</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-400">Best score</dt>
                      <dd className="font-semibold text-white">{summary.bestScore}%</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-400">Correct answers</dt>
                      <dd className="font-semibold text-white">
                        {summary.totalCorrect} / {summary.questionsSolved}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    Open the progress page for topic-wise accuracy and full attempt history.
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Topic-wise performance and weekly activity will appear here after you complete your
                  first practice set.
                </p>
              )}
              <Button to="/progress" variant="secondary" size="sm" className="mt-4 w-full">
                View progress page
              </Button>
            </div>

            <div className="rounded-2xl border border-electric-500/30 bg-gradient-to-br from-electric-600/15 to-navy-900 p-5">
              <p className="text-sm font-semibold text-white">Account ready ✅</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Your profile and practice attempts are secured with Row Level Security. Only you can
                read or update your data.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
