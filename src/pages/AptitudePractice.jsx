import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Loader2,
  Send,
} from 'lucide-react'
import Button from '../components/Button.jsx'
import {
  DIFFICULTIES,
  difficultyBadgeClass,
  difficultyLabel,
  fetchPracticeQuestions,
  formatClock,
  saveAttempt,
} from '../lib/aptitude.js'

const LETTERS = ['A', 'B', 'C', 'D']

function parseSetup(searchParams) {
  const topic = searchParams.get('topic') || null
  const rawDifficulty = searchParams.get('difficulty')
  const difficulty = DIFFICULTIES.some((d) => d.value === rawDifficulty) ? rawDifficulty : null
  const rawCount = Number.parseInt(searchParams.get('count') ?? '', 10)
  const count = Number.isFinite(rawCount) ? Math.min(Math.max(rawCount, 1), 50) : 10
  return { topic, difficulty, count }
}

export default function AptitudePractice() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { topic, difficulty, count } = parseSetup(searchParams)

  const [reloadKey, setReloadKey] = useState(0)
  const [questions, setQuestions] = useState(null)
  const [loadError, setLoadError] = useState('')

  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [elapsed, setElapsed] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const startedAtRef = useRef(0)

  useEffect(() => {
    let active = true

    fetchPracticeQuestions({ topic, difficulty, count })
      .then((data) => {
        if (!active) return
        startedAtRef.current = Date.now()
        setElapsed(0)
        setCurrent(0)
        setAnswers({})
        setQuestions(data)
      })
      .catch((err) => {
        if (!active) return
        console.error('Failed to load practice questions:', err)
        setLoadError('We could not load this practice set. Check your connection and try again.')
      })

    return () => {
      active = false
    }
  }, [topic, difficulty, count, reloadKey])

  const ready = Array.isArray(questions) && questions.length > 0

  useEffect(() => {
    if (!ready) return undefined
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000))
    }, 1000)
    return () => clearInterval(id)
  }, [ready])

  const total = questions?.length ?? 0
  const question = ready ? questions[current] : null
  const selected = question ? answers[question.id] : undefined
  const answeredCount = ready
    ? questions.reduce((n, q) => n + (answers[q.id] !== undefined ? 1 : 0), 0)
    : 0
  const unansweredCount = total - answeredCount
  const isLast = ready && current === total - 1

  const topicLabel = topic ?? 'All topics'
  const activeDifficultyLabel = difficulty ? difficultyLabel(difficulty) : 'All difficulties'

  const retry = () => {
    setLoadError('')
    setQuestions(null)
    setReloadKey((key) => key + 1)
  }

  const goTo = (index) => {
    setConfirming(false)
    setSubmitError('')
    setCurrent(index)
  }

  const selectOption = (optionIndex) => {
    if (submitting || !question) return
    setSubmitError('')
    setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))
  }

  const submit = async () => {
    if (submitting || !ready) return
    setSubmitting(true)
    setSubmitError('')

    const payload = questions.map((q) => {
      const choice = answers[q.id]
      const selectedOption = choice === undefined ? null : choice
      return {
        question_id: q.id,
        topic: q.topic,
        difficulty: q.difficulty,
        selected_option: selectedOption,
        correct_option: q.correct_option,
        is_correct: selectedOption === q.correct_option,
      }
    })
    const score = payload.filter((a) => a.is_correct).length
    const durationSeconds = Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000))

    try {
      const saved = await saveAttempt({
        score,
        total: questions.length,
        answers: payload,
        durationSeconds,
      })
      navigate(`/aptitude/attempts/${saved.id}`, {
        replace: true,
        state: { justCompleted: true },
      })
    } catch (err) {
      console.error('Failed to save attempt:', err)
      setSubmitError('We could not save your attempt. Check your connection and try again.')
      setSubmitting(false)
    }
  }

  const handleFinishClick = () => {
    if (submitting) return
    setSubmitError('')
    if (unansweredCount > 0) {
      setConfirming(true)
      return
    }
    submit()
  }

  const handleNext = () => {
    if (!isLast) {
      goTo(current + 1)
      return
    }
    handleFinishClick()
  }

  const handleQuit = () => {
    if (
      answeredCount === 0 ||
      window.confirm('Leave this practice set? Your answers will not be saved.')
    ) {
      navigate('/aptitude')
    }
  }

  return (
    <section className="grid-backdrop relative min-h-[70vh] overflow-hidden py-10 sm:py-14">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-electric-600/15 blur-[110px]" />

      <div className="relative mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" className="-ml-3" onClick={handleQuit}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Exit practice
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
              {topicLabel}
            </span>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                difficulty ? difficultyBadgeClass(difficulty) : 'border-white/10 bg-white/5 text-slate-300'
              }`}
            >
              {activeDifficultyLabel}
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-electric-400/30 bg-electric-500/10 px-3 py-1 text-xs font-semibold tabular-nums text-electric-300"
              aria-label={`Time elapsed ${formatClock(elapsed)}`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatClock(elapsed)}
            </span>
          </div>
        </div>

        {loadError ? (
          <div className="mt-10 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6">
            <p className="text-sm text-rose-100">{loadError}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button size="sm" onClick={retry}>
                Try again
              </Button>
              <Button to="/aptitude" variant="secondary" size="sm">
                Back to Aptitude
              </Button>
            </div>
          </div>
        ) : questions === null ? (
          <div className="mt-16 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-electric-400" aria-hidden="true" />
            <p className="text-sm">Preparing your practice set…</p>
          </div>
        ) : total === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
            <h1 className="text-xl font-semibold text-white">No questions match this set</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              Try a different topic or difficulty — there are 50 questions waiting in the bank.
            </p>
            <Button to="/aptitude" className="mt-6" size="sm">
              Build another set
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-7 flex items-center justify-between gap-4 text-sm">
              <p className="font-medium text-slate-200">
                Question {current + 1} <span className="text-slate-500">of {total}</span>
              </p>
              <p className="text-xs text-slate-400">
                Answered {answeredCount} / {total}
              </p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-electric-600 to-electric-400 transition-all duration-300"
                style={{ width: `${((current + 1) / total) * 100}%` }}
              />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_270px]">
              <div className="rounded-2xl border border-white/10 bg-navy-900/90 p-6 shadow-2xl shadow-black/30 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                    {question.topic}
                  </span>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${difficultyBadgeClass(
                      question.difficulty,
                    )}`}
                  >
                    {difficultyLabel(question.difficulty)}
                  </span>
                </div>

                <h1 className="mt-4 text-lg font-semibold leading-relaxed text-white sm:text-xl">
                  {question.question}
                </h1>

                <div
                  className="mt-6 space-y-3"
                  role="group"
                  aria-label="Answer options"
                >
                  {(question.options ?? []).map((option, index) => {
                    const isSelected = selected === index
                    return (
                      <button
                        key={`${question.id}-${index}`}
                        type="button"
                        aria-pressed={isSelected}
                        disabled={submitting}
                        onClick={() => selectOption(index)}
                        className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 disabled:opacity-60 ${
                          isSelected
                            ? 'border-electric-400/70 bg-electric-500/15 ring-1 ring-electric-400/40'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold ${
                            isSelected
                              ? 'border-electric-400 bg-electric-500 text-white'
                              : 'border-white/15 bg-white/5 text-slate-300'
                          }`}
                          aria-hidden="true"
                        >
                          {LETTERS[index] ?? index + 1}
                        </span>
                        <span
                          className={`text-sm leading-relaxed sm:text-[15px] ${
                            isSelected ? 'text-white' : 'text-slate-200'
                          }`}
                        >
                          {option}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {confirming && (
                  <div
                    role="alert"
                    className="mt-6 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-medium text-amber-100">
                          {unansweredCount} question{unansweredCount === 1 ? '' : 's'} left
                          unanswered
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-amber-100/80">
                          Unanswered questions are marked incorrect. Submit your attempt now, or go
                          back and answer {unansweredCount === 1 ? 'it' : 'them'}.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button size="sm" onClick={submit} disabled={submitting}>
                            {submitting ? (
                              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            ) : (
                              <Send className="h-4 w-4" aria-hidden="true" />
                            )}
                            {submitting ? 'Saving…' : 'Submit anyway'}
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setConfirming(false)}
                            disabled={submitting}
                          >
                            Keep reviewing
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {submitError && (
                  <div
                    role="alert"
                    className="mt-6 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100"
                  >
                    {submitError}
                  </div>
                )}

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => goTo(current - 1)}
                    disabled={current === 0 || submitting}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </Button>

                  <span className="hidden text-xs text-slate-500 md:block">
                    {selected !== undefined
                      ? 'Answer saved — you can change it until you submit.'
                      : 'Select the option you think is correct.'}
                  </span>

                  {isLast ? (
                    <Button size="sm" onClick={handleFinishClick} disabled={submitting}>
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Send className="h-4 w-4" aria-hidden="true" />
                      )}
                      {submitting ? 'Saving…' : 'Submit practice'}
                    </Button>
                  ) : (
                    <Button size="sm" onClick={handleNext} disabled={submitting}>
                      Next
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </div>

              <aside className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h2 className="text-sm font-semibold text-white">Question map</h2>
                  <div className="mt-4 grid grid-cols-5 gap-2">
                    {questions.map((q, index) => {
                      const isAnswered = answers[q.id] !== undefined
                      const isCurrent = index === current
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => goTo(index)}
                          aria-label={`Question ${index + 1}${
                            isCurrent ? ', current' : isAnswered ? ', answered' : ', not answered'
                          }`}
                          aria-current={isCurrent ? 'step' : undefined}
                          className={`h-9 rounded-lg border text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 ${
                            isCurrent
                              ? 'border-electric-400 bg-electric-500/20 text-white ring-2 ring-electric-400/40'
                              : isAnswered
                                ? 'border-electric-500/40 bg-electric-600/30 text-electric-100'
                                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          {index + 1}
                        </button>
                      )
                    })}
                  </div>

                  <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-4 text-xs text-slate-400">
                    <li className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm border border-electric-400 bg-electric-500/20" />
                      Current question
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm border border-electric-500/40 bg-electric-600/40" />
                      Answered ({answeredCount})
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm border border-white/15 bg-white/[0.03]" />
                      Not answered ({unansweredCount})
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-xs leading-relaxed text-slate-400">
                  <p className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Clock className="h-4 w-4 text-electric-400" aria-hidden="true" />
                    Timed practice
                  </p>
                  <p className="mt-2">
                    The timer runs while you work. Move between questions freely and change answers
                    until you submit.
                  </p>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
