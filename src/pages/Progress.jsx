import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Clock,
  Flame,
  History,
  Loader2,
  Target,
  TrendingUp,
} from 'lucide-react'
import Button from '../components/Button.jsx'
import {
  attemptTopics,
  fetchAttempts,
  formatAttemptDate,
  formatDuration,
  scorePercent,
  summarizeAttempts,
  summarizeTopics,
  topicMeta,
} from '../lib/aptitude.js'

export default function Progress() {
  const [attempts, setAttempts] = useState(null)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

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
        setError('We could not load your progress. Check your connection and try again.')
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const retry = useCallback(() => {
    setError('')
    setAttempts(null)
    setReloadKey((key) => key + 1)
  }, [])

  const summary = useMemo(() => summarizeAttempts(attempts ?? []), [attempts])
  const topics = useMemo(() => summarizeTopics(attempts ?? []), [attempts])

  const statCards = [
    { label: 'Questions attempted', value: summary.questionsSolved, icon: Target },
    {
      label: 'Average score',
      value: summary.averageScore === null ? '—' : `${summary.averageScore}%`,
      icon: TrendingUp,
    },
    {
      label: 'Best score',
      value: summary.bestScore === null ? '—' : `${summary.bestScore}%`,
      icon: BarChart3,
    },
    {
      label: 'Preparation streak',
      value: `${summary.streak} ${summary.streak === 1 ? 'day' : 'days'}`,
      icon: Flame,
    },
  ]

  return (
    <section className="grid-backdrop relative min-h-[70vh] overflow-hidden py-10 sm:py-14">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-electric-600/15 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Button to="/dashboard" variant="ghost" size="sm" className="-ml-3">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Dashboard
        </Button>

        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
              Progress Analytics
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Your preparation, in numbers
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              Every practice attempt is stored securely in your account. Watch your accuracy and
              topic strengths improve over time.
            </p>
          </div>
          <Button to="/aptitude" size="sm">
            Start practice
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {error ? (
          <div className="mt-10 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6">
            <p className="text-sm text-rose-100">{error}</p>
            <Button variant="secondary" size="sm" className="mt-4" onClick={retry}>
              Try again
            </Button>
          </div>
        ) : attempts === null ? (
          <div className="mt-16 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-electric-400" aria-hidden="true" />
            <p className="text-sm">Loading your progress…</p>
          </div>
        ) : attempts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center sm:p-12">
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-electric-500/15 text-electric-400">
              <BarChart3 className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-semibold text-white">No practice attempts yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
              Complete your first aptitude practice set and your scores, topic accuracy, and streak
              will appear here.
            </p>
            <Button to="/aptitude" className="mt-6" size="sm">
              Start aptitude practice
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {statCards.map((stat) => {
                const Icon = stat.icon
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-medium text-slate-400">{stat.label}</p>
                      <Icon className="h-4 w-4 text-electric-400" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-white">{stat.value}</p>
                  </div>
                )
              })}
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                    <History className="h-5 w-5 text-electric-400" aria-hidden="true" />
                    Attempt history
                  </h2>
                  <span className="text-xs text-slate-500">
                    {summary.sessions} session{summary.sessions === 1 ? '' : 's'}
                  </span>
                </div>

                <ul className="mt-4 space-y-3">
                  {attempts.map((attempt) => {
                    const percent = scorePercent(attempt.score, attempt.total)
                    const tone =
                      percent >= 80
                        ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                        : percent >= 50
                          ? 'border-amber-400/30 bg-amber-500/10 text-amber-300'
                          : 'border-rose-400/30 bg-rose-500/10 text-rose-300'
                    return (
                      <li key={attempt.id}>
                        <Link
                          to={`/aptitude/attempts/${attempt.id}`}
                          className="group flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-500/40 hover:bg-white/[0.05] sm:flex-nowrap sm:p-5"
                        >
                          <span
                            className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-sm font-bold ${tone}`}
                          >
                            {percent}%
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-white">
                              {attemptTopics(attempt)}
                            </span>
                            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                              <span>
                                {attempt.score} / {attempt.total} correct
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                {formatDuration(attempt.duration_seconds)}
                              </span>
                              <span>{formatAttemptDate(attempt.created_at)}</span>
                            </span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-electric-400">
                            Review
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <aside className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h2 className="text-base font-semibold text-white">Topic performance</h2>
                  {topics.length === 0 ? (
                    <p className="mt-2 text-sm text-slate-400">
                      Topic accuracy will appear after your next attempt.
                    </p>
                  ) : (
                    <ul className="mt-4 space-y-4">
                      {topics.map((row) => {
                        const meta = topicMeta(row.topic)
                        const Icon = meta.icon
                        return (
                          <li key={row.topic}>
                            <div className="flex items-center justify-between gap-3 text-sm">
                              <span className="flex min-w-0 items-center gap-2 font-medium text-slate-200">
                                <Icon
                                  className="h-4 w-4 shrink-0 text-electric-400"
                                  aria-hidden="true"
                                />
                                <span className="truncate">{row.topic}</span>
                              </span>
                              <span className="shrink-0 text-xs font-semibold text-slate-200">
                                {row.accuracy}%
                              </span>
                            </div>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-electric-600 to-electric-400"
                                style={{ width: `${row.accuracy}%` }}
                              />
                            </div>
                            <p className="mt-1.5 text-xs text-slate-500">
                              {row.correct} of {row.total} correct
                            </p>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border border-electric-500/30 bg-gradient-to-br from-electric-600/15 to-navy-900 p-5">
                  <p className="text-sm font-semibold text-white">Turn weak topics into strengths</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    Focus your next set on the topic with the lowest accuracy, then review every
                    explanation after submitting.
                  </p>
                  <Button to="/aptitude" variant="secondary" size="sm" className="mt-4 w-full">
                    Build a practice set
                  </Button>
                </div>
              </aside>
            </div>

            <p className="mt-6 text-xs text-slate-500">
              Based on your latest {attempts.length} attempt{attempts.length === 1 ? '' : 's'}, saved
              to your account.
            </p>
          </>
        )}
      </div>
    </section>
  )
}
