import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Flame,
  History,
  ListChecks,
  Loader2,
  Play,
  Target,
  TrendingUp,
} from 'lucide-react'
import Button from '../components/Button.jsx'
import {
  DIFFICULTIES,
  SET_SIZES,
  attemptTopics,
  buildTopicSummaries,
  difficultyLabel,
  fetchAttempts,
  fetchQuestionIndex,
  formatShortDate,
  scorePercent,
  summarizeAttempts,
  summarizeTopics,
  topicMeta,
} from '../lib/aptitude.js'

const difficultyOptions = [
  { value: 'all', label: 'All' },
  ...DIFFICULTIES.map((d) => ({ value: d.value, label: d.label })),
]

export default function Aptitude() {
  const navigate = useNavigate()

  const [index, setIndex] = useState(null)
  const [attempts, setAttempts] = useState([])
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [topic, setTopic] = useState('all')
  const [difficulty, setDifficulty] = useState('all')
  const [count, setCount] = useState(5)

  useEffect(() => {
    let active = true

    Promise.all([fetchQuestionIndex(), fetchAttempts(100)])
      .then(([questionIndex, attemptRows]) => {
        if (!active) return
        setIndex(questionIndex)
        setAttempts(attemptRows)
      })
      .catch((err) => {
        if (!active) return
        console.error('Failed to load aptitude hub:', err)
        setError('We could not load the aptitude question bank. Please try again.')
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const loading = index === null && !error

  const retry = useCallback(() => {
    setError('')
    setIndex(null)
    setAttempts([])
    setReloadKey((key) => key + 1)
  }, [])

  const topics = useMemo(() => buildTopicSummaries(index ?? []), [index])
  const summary = useMemo(() => summarizeAttempts(attempts), [attempts])
  const topicStats = useMemo(() => summarizeTopics(attempts), [attempts])

  const accuracyByTopic = useMemo(
    () => Object.fromEntries(topicStats.map((row) => [row.topic, row.accuracy])),
    [topicStats],
  )

  const countMatching = useCallback(
    (nextTopic, nextDifficulty) =>
      (index ?? []).filter(
        (row) =>
          (nextTopic === 'all' || row.topic === nextTopic) &&
          (nextDifficulty === 'all' || row.difficulty === nextDifficulty),
      ).length,
    [index],
  )

  const matching = countMatching(topic, difficulty)
  const effectiveCount = Math.min(count, matching)
  const recentAttempts = attempts.slice(0, 5)

  const selectedTopicLabel = topic === 'all' ? 'All topics' : topic
  const selectedDifficultyLabel = difficulty === 'all' ? 'All difficulties' : difficultyLabel(difficulty)

  const startPractice = () => {
    if (matching === 0) return
    const params = new URLSearchParams()
    if (topic !== 'all') params.set('topic', topic)
    if (difficulty !== 'all') params.set('difficulty', difficulty)
    params.set('count', String(effectiveCount))
    navigate(`/aptitude/practice?${params.toString()}`)
  }

  const statCards = [
    { label: 'Questions attempted', value: summary.questionsSolved, icon: ListChecks },
    { label: 'Practice sessions', value: summary.sessions, icon: Target },
    {
      label: 'Average score',
      value: summary.averageScore === null ? '—' : `${summary.averageScore}%`,
      icon: TrendingUp,
    },
    {
      label: 'Preparation streak',
      value: `${summary.streak} ${summary.streak === 1 ? 'day' : 'days'}`,
      icon: Flame,
    },
  ]

  return (
    <section className="grid-backdrop relative overflow-hidden py-10 sm:py-14">
      <div className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-electric-600/15 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
              Aptitude Practice
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Practice smarter, one set at a time
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              Build your own set from 50 original quantitative questions across 10 placement topics.
              Every attempt is scored, saved, and explained.
            </p>
          </div>
          <Button to="/dashboard" variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Button>
        </div>

        {loading ? (
          <div className="mt-16 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-electric-400" aria-hidden="true" />
            <p className="text-sm">Loading question bank…</p>
          </div>
        ) : error ? (
          <div className="mt-10 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6">
            <p className="text-sm text-rose-100">{error}</p>
            <Button variant="secondary" size="sm" className="mt-4" onClick={retry}>
              Try again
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
              <div className="space-y-9 lg:col-span-2">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-white">1. Choose a topic</h2>
                    <span className="text-xs text-slate-500">
                      {topics.length} topics · {index?.length ?? 0} questions
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      aria-pressed={topic === 'all'}
                      onClick={() => setTopic('all')}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 ${
                        topic === 'all'
                          ? 'border-electric-400/60 bg-electric-500/10 ring-1 ring-electric-400/40'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]'
                      }`}
                    >
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric-500/15 text-electric-400">
                        <Calculator className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-white">All topics</span>
                        <span className="mt-0.5 block text-xs text-slate-400">
                          Mixed set from every topic · {index?.length ?? 0} questions
                        </span>
                      </span>
                    </button>

                    {topics.map((item) => {
                      const meta = topicMeta(item.topic)
                      const Icon = meta.icon
                      const selected = topic === item.topic
                      const accuracy = accuracyByTopic[item.topic]
                      return (
                        <button
                          key={item.topic}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setTopic(item.topic)}
                          className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 ${
                            selected
                              ? 'border-electric-400/60 bg-electric-500/10 ring-1 ring-electric-400/40'
                              : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]'
                          }`}
                        >
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-electric-400">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-white">
                              {item.topic}
                            </span>
                            <span className="mt-0.5 block text-xs text-slate-400">
                              {item.total} questions
                              {accuracy !== undefined && (
                                <span className="text-emerald-300"> · {accuracy}% accuracy</span>
                              )}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-white">
                    2. Difficulty &amp; set length
                  </h2>

                  <div className="mt-4 grid gap-6 sm:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium text-slate-300">Difficulty</p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {difficultyOptions.map((option) => {
                          const available = countMatching(topic, option.value)
                          const selected = difficulty === option.value
                          return (
                            <button
                              key={option.value}
                              type="button"
                              aria-pressed={selected}
                              disabled={available === 0}
                              onClick={() => setDifficulty(option.value)}
                              className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 disabled:cursor-not-allowed disabled:opacity-40 ${
                                selected
                                  ? 'border-electric-400/60 bg-electric-500/15 text-white'
                                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                              }`}
                            >
                              {option.label}
                              <span className="ml-1.5 text-xs text-slate-400">{available}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-300">Number of questions</p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {SET_SIZES.map((size) => {
                          const selected = count === size
                          const disabled = size > matching
                          return (
                            <button
                              key={size}
                              type="button"
                              aria-pressed={selected}
                              disabled={disabled}
                              onClick={() => setCount(size)}
                              className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 disabled:cursor-not-allowed disabled:opacity-40 ${
                                selected
                                  ? 'border-electric-400/60 bg-electric-500/15 text-white'
                                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                              }`}
                            >
                              {size}
                            </button>
                          )
                        })}
                      </div>
                      {matching > 0 && effectiveCount < count && (
                        <p className="mt-2 text-xs text-amber-300">
                          Only {matching} question{matching === 1 ? '' : 's'}{' '}
                          {matching === 1 ? 'matches' : 'match'} this filter — your set will have{' '}
                          {effectiveCount}.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <aside className="space-y-4">
                <div className="rounded-2xl border border-electric-500/30 bg-gradient-to-br from-electric-600/15 to-navy-900 p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric-400">
                    Your practice set
                  </p>
                  <div className="mt-4 flex items-end gap-2">
                    <span className="text-5xl font-bold leading-none text-white">
                      {effectiveCount}
                    </span>
                    <span className="pb-1 text-sm text-slate-300">
                      question{effectiveCount === 1 ? '' : 's'}
                    </span>
                  </div>

                  <dl className="mt-5 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-400">Topic</dt>
                      <dd className="text-right font-medium text-white">{selectedTopicLabel}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-400">Difficulty</dt>
                      <dd className="text-right font-medium text-white">
                        {selectedDifficultyLabel}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-400">Estimated time</dt>
                      <dd className="text-right font-medium text-white">
                        ~{Math.max(1, effectiveCount)} min
                      </dd>
                    </div>
                  </dl>

                  <Button className="mt-6 w-full" onClick={startPractice} disabled={matching === 0}>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Start practice
                  </Button>
                  <p className="mt-3 text-xs leading-relaxed text-slate-400">
                    Questions are shuffled and timed. Unanswered questions count as incorrect.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                    <History className="h-4 w-4 text-electric-400" aria-hidden="true" />
                    Recent attempts
                  </h2>

                  {recentAttempts.length === 0 ? (
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      No attempts yet. Your completed practice sets and scores will show up here.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {recentAttempts.map((attempt) => {
                        const percent = scorePercent(attempt.score, attempt.total)
                        return (
                          <li key={attempt.id}>
                            <Link
                              to={`/aptitude/attempts/${attempt.id}`}
                              className="group flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-3.5 py-3 transition-colors hover:border-electric-500/40 hover:bg-white/[0.05]"
                            >
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-medium text-slate-100">
                                  {attemptTopics(attempt)}
                                </span>
                                <span className="mt-0.5 block text-xs text-slate-500">
                                  {formatShortDate(attempt.created_at)} · {attempt.score}/
                                  {attempt.total} correct
                                </span>
                              </span>
                              <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-electric-400">
                                {percent}%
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
                  )}

                  <Button to="/progress" variant="secondary" size="sm" className="mt-4 w-full">
                    View all attempts
                  </Button>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
