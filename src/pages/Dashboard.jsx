import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  Code2,
  Loader2,
  LogOut,
  Mic,
  Timer,
  UserRound,
} from 'lucide-react'
import Button from '../components/Button.jsx'
import { useAuth } from '../context/authContext.js'

const modules = [
  {
    title: 'Aptitude Practice',
    description: 'Quantitative, reasoning, and verbal practice.',
    to: '/aptitude',
    icon: Calculator,
    status: 'Coming in Days 11–17',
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

const stats = [
  { label: 'Questions solved', value: '0' },
  { label: 'Mock tests taken', value: '0' },
  { label: 'Average score', value: '—' },
  { label: 'Preparation streak', value: '0 days' },
]

export default function Dashboard() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  const fullName = profile?.full_name || user?.user_metadata?.full_name || 'Student'
  const firstName = fullName.split(' ')[0]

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
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <p className="text-xs font-medium text-slate-400">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-white">{stat.value}</p>
            </div>
          ))}
        </div>

        <p className="mt-3 text-xs text-slate-500">
          These are your real stats — they will fill up as you practice once the aptitude and mock
          test modules go live.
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
                    className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-500/40 hover:bg-white/[0.05]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-electric-500/15 text-electric-400">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-400">
                        {module.status}
                      </span>
                    </div>
                    <h3 className="mt-4 font-semibold text-white">{module.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{module.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-electric-400">
                      Open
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
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Topic-wise performance and weekly activity will appear here after you complete your
                first practice sets.
              </p>
              <Button to="/progress" variant="secondary" size="sm" className="mt-4 w-full">
                View progress page
              </Button>
            </div>

            <div className="rounded-2xl border border-electric-500/30 bg-gradient-to-br from-electric-600/15 to-navy-900 p-5">
              <p className="text-sm font-semibold text-white">Account ready ✅</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Your student profile is created and secured with Row Level Security. Only you can
                read or update your profile row.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
