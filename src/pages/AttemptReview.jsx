import { useCallback, useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Lightbulb,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import Button from '../components/Button.jsx'
import {
  attemptTopics,
  difficultyBadgeClass,
  difficultyLabel,
  fetchAttemptReview,
  formatAttemptDate,
  formatDuration,
  retakeSearch,
  scorePercent,
  summarizeTopics,
  topicMeta,
} from '../lib/aptitude.js'

const LETTERS = ['A', 'B', 'C', 'D']

function resultMessage(percent) {
  if (percent === 100) {
    return {
      title: 'Perfect score!',
      body: 'Every question correct. Try a harder difficulty or a new topic next.',
    }
  }
  if (percent >= 80) {
    return {
      title: 'Excellent work!',
      body: 'You have a strong grip on this set. Keep the momentum going.',
    }
  }
  if (percent >= 50) {
    return {
      title: 'Good effort!',
      body: 'Review the explanations below and retry the topics where you slipped.',
    }
  }
  return {
    title: 'Keep practicing!',
    body: 'Every attempt sharpens your accuracy. Read each explanation, then try another set.',
  }
}

export default function AttemptReview() {
  const { attemptId } = useParams()
  const location = useLocation()
  const justCompleted = Boolean(location.state?.justCompleted)

  const [status, setStatus] = useState('loading')
  const [data, setData] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    fetchAttemptReview(attemptId)
      .then((result) => {
        if (!active) return
        if (!result) {
          setStatus('not-found')
          return
        }
        setData(result)
        setStatus('ready')
      })
      .catch((err) => {
        if (!active) return
        console.error('Failed to load attempt:', err)
        setStatus('error')
      })

    return () => {
      active = false
    }
  }, [attemptId, reloadKey])

  const retry = useCallback(() => {
    setStatus('loading')
    setReloadKey((key) => key + 1)
  }, [])

  if (status === 'loading') {
    return (
      <section className="grid-backdrop relative min-h-[60vh] overflow-hidden py-14">
        <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-3 px-5 text-slate-400">
          <Loader2 className="h-7 w-7 animate-spin text-electric-400" aria-hidden="true" />
          <p className="text-sm">Loading your result…</p>
        </div>
      </section>
    )
  }

  if (status === 'not-found' || status === 'error' || !data) {
    return (
      <section className="grid-backdrop relative min-h-[60vh] overflow-hidden py-14">
        <div className="relative mx-auto max-w-3xl px-5 sm:px-8">
          <div className="rounded-2xl border border-white/10 bg-navy-900/90 p-6 sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {status === 'not-found' ? 'Attempt not found' : 'Could not load this attempt'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {status === 'not-found'
                ? 'This attempt does not exist, or it belongs to another account.'
                : 'Something went wrong while fetching your result. Check your connection and try again.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {status === 'error' && (
                <Button size="sm" onClick={retry}>
                  Try again
                </Button>
              )}
              <Button to="/aptitude" variant="secondary" size="sm">
                Back to Aptitude
              </Button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const { attempt, questionsById } = data
  const answers = attempt.answers ?? []
  const percent = scorePercent(attempt.score, attempt.total)
  const message = resultMessage(percent)
  const incorrectCount = answers.filter(
    (a) => !a.is_correct && a.selected_option !== null && a.selected_option !== undefined,
  ).length
  const unansweredCount = answers.filter(
    (a) => a.selected_option === null || a.selected_option === undefined,
  ).length
  const topics = summarizeTopics([attempt])
  const radius = 60
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - Math.min(Math.max(percent, 0), 100) / 100)

  return (
    <section className="grid-backdrop relative overflow-hidden py-10 sm:py-14">
      <div className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-electric-600/15 blur-[110px]" />

      <div className="relative mx-auto max-w-4xl px-5 sm:px-8">
        <Button to="/aptitude" variant="ghost" size="sm" className="-ml-3">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Aptitude practice
        </Button>

        <div className="mt-6 rounded-2xl border border-white/10 bg-navy-900/90 p-6 shadow-2xl shadow-black/30 sm:p-8">
          <div className="flex flex-col gap-7 md:flex-row md:items-center">
            <div className="relative mx-auto h-[148px] w-[148px] shrink-0 md:mx-0">
              <svg
                viewBox="0 0 148 148"
                className="h-full w-full"
                role="img"
                aria-label={`Score ${percent} percent`}
              >
                <circle
                  cx="74"
                  cy="74"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="10"
                />
                <circle
                  cx="74"
                  cy="74"
                  r={radius}
                  fill="none"
                  stroke="url(#scoreRing)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 74 74)"
                />
                <defs>
                  <linearGradient id="scoreRing" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-white">{percent}%</span>
                <span className="mt-0.5 text-xs text-slate-400">
                  {attempt.score} / {attempt.total} correct
                </span>
              </div>
            </div>

            <div className="min-w-0 flex-1 text-center md:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
                {justCompleted ? 'Practice complete' : 'Attempt review'}
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {message.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{message.body}</p>
              <p className="mt-3 text-xs text-slate-500">
                {attemptTopics(attempt)} · {formatAttemptDate(attempt.created_at)}
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
                <Button to={`/aptitude/practice?${retakeSearch(attempt)}`} size="sm">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Retake this set
                </Button>
                <Button to="/aptitude" variant="secondary" size="sm">
                  Practice another set
                </Button>
                <Button to="/progress" variant="ghost" size="sm">
                  View progress
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.07] p-4">
              <p className="text-xs font-medium text-emerald-300">Correct</p>
              <p className="mt-1.5 text-2xl font-bold text-white">{attempt.score}</p>
            </div>
            <div className="rounded-xl border border-rose-400/20 bg-rose-500/[0.07] p-4">
              <p className="text-xs font-medium text-rose-300">Incorrect</p>
              <p className="mt-1.5 text-2xl font-bold text-white">{incorrectCount}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs font-medium text-slate-400">Unanswered</p>
              <p className="mt-1.5 text-2xl font-bold text-white">{unansweredCount}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Time taken
              </p>
              <p className="mt-1.5 text-2xl font-bold text-white">
                {formatDuration(attempt.duration_seconds)}
              </p>
            </div>
          </div>
        </div>

        {topics.length > 0 && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <h2 className="text-base font-semibold text-white">Topic breakdown</h2>
            <ul className="mt-4 space-y-4">
              {topics.map((row) => {
                const meta = topicMeta(row.topic)
                const Icon = meta.icon
                return (
                  <li key={row.topic}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex min-w-0 items-center gap-2 font-medium text-slate-200">
                        <Icon className="h-4 w-4 shrink-0 text-electric-400" aria-hidden="true" />
                        <span className="truncate">{row.topic}</span>
                      </span>
                      <span className="shrink-0 text-xs text-slate-400">
                        {row.correct}/{row.total} correct ·{' '}
                        <span className="font-semibold text-slate-200">{row.accuracy}%</span>
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-electric-600 to-electric-400"
                        style={{ width: `${row.accuracy}%` }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        <div className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-lg font-semibold text-white">Review answers</h2>
            <span className="text-xs text-slate-500">
              Correct answers and step-by-step explanations
            </span>
          </div>

          <ol className="mt-4 space-y-4">
            {answers.map((item, index) => {
              const question = questionsById[item.question_id]
              const selected = item.selected_option
              const wasAnswered = selected !== null && selected !== undefined
              const isCorrect = Boolean(item.is_correct)
              const correctOption = question?.correct_option ?? item.correct_option

              return (
                <li
                  key={item.question_id ?? index}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-white">Question {index + 1}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                          isCorrect
                            ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                            : wasAnswered
                              ? 'border-rose-400/30 bg-rose-500/10 text-rose-300'
                              : 'border-white/10 bg-white/5 text-slate-400'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : wasAnswered ? (
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {isCorrect ? 'Correct' : wasAnswered ? 'Incorrect' : 'Not answered'}
                      </span>
                      {item.topic && (
                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300">
                          {item.topic}
                        </span>
                      )}
                      {item.difficulty && (
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${difficultyBadgeClass(
                            item.difficulty,
                          )}`}
                        >
                          {difficultyLabel(item.difficulty)}
                        </span>
                      )}
                    </div>
                  </div>

                  {question ? (
                    <>
                      <p className="mt-3 text-base font-medium leading-relaxed text-white">
                        {question.question}
                      </p>

                      <ul className="mt-4 space-y-2">
                        {(question.options ?? []).map((option, optionIndex) => {
                          const isCorrectOption = optionIndex === correctOption
                          const isYourWrong = optionIndex === selected && !isCorrectOption
                          return (
                            <li
                              key={optionIndex}
                              className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${
                                isCorrectOption
                                  ? 'border-emerald-400/40 bg-emerald-500/10'
                                  : isYourWrong
                                    ? 'border-rose-400/40 bg-rose-500/10'
                                    : 'border-white/10 bg-white/[0.02]'
                              }`}
                            >
                              <span
                                className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-semibold ${
                                  isCorrectOption
                                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                                    : isYourWrong
                                      ? 'border-rose-400/50 bg-rose-500/20 text-rose-200'
                                      : 'border-white/15 bg-white/5 text-slate-400'
                                }`}
                                aria-hidden="true"
                              >
                                {LETTERS[optionIndex] ?? optionIndex + 1}
                              </span>
                              <span
                                className={`flex-1 text-sm leading-relaxed ${
                                  isCorrectOption
                                    ? 'text-emerald-50'
                                    : isYourWrong
                                      ? 'text-rose-50'
                                      : 'text-slate-300'
                                }`}
                              >
                                {option}
                              </span>
                              {isCorrectOption && (
                                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-emerald-300">
                                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                  <span className="hidden sm:inline">Correct answer</span>
                                </span>
                              )}
                              {isYourWrong && (
                                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-rose-300">
                                  <XCircle className="h-4 w-4" aria-hidden="true" />
                                  <span className="hidden sm:inline">Your answer</span>
                                </span>
                              )}
                            </li>
                          )
                        })}
                      </ul>

                      {!wasAnswered && (
                        <p className="mt-3 text-xs text-slate-400">
                          You did not answer this question — it was marked incorrect.
                        </p>
                      )}

                      <div className="mt-4 rounded-xl border border-electric-500/20 bg-electric-500/[0.06] p-4">
                        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-electric-300">
                          <Lightbulb className="h-4 w-4" aria-hidden="true" />
                          Explanation
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-200">
                          {question.explanation}
                        </p>
                      </div>
                    </>
                  ) : (
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                      This question is no longer available in the question bank. Your answer:{' '}
                      {wasAnswered ? `option ${LETTERS[selected] ?? selected + 1}` : 'not answered'} ·
                      Correct answer: option{' '}
                      {Number.isInteger(correctOption)
                        ? (LETTERS[correctOption] ?? correctOption + 1)
                        : '—'}
                      .
                    </p>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
