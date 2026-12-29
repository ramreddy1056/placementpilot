import {
  BarChart3,
  Clock,
  Dices,
  Gauge,
  Landmark,
  Percent,
  Scale,
  Shuffle,
  TrendingUp,
  Users,
} from 'lucide-react'
import { supabase } from './supabase.js'

const NOT_CONFIGURED_MESSAGE =
  'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.'

export const TOPIC_META = {
  Percentages: {
    icon: Percent,
    description: 'Percentage change, comparisons, and multi-step problems.',
  },
  'Profit & Loss': {
    icon: TrendingUp,
    description: 'Cost price, selling price, discounts, and marked price.',
  },
  'Simple & Compound Interest': {
    icon: Landmark,
    description: 'Simple interest, compound interest, and their difference.',
  },
  'Ratio & Proportion': {
    icon: Scale,
    description: 'Sharing amounts, combining ratios, and proportions.',
  },
  'Averages & Mixtures': {
    icon: BarChart3,
    description: 'Averages, weighted averages, and mixture problems.',
  },
  'Time & Work': {
    icon: Clock,
    description: 'Work rates, pipes and cisterns, and combined work.',
  },
  'Time, Speed & Distance': {
    icon: Gauge,
    description: 'Speed, trains, boats and streams, and average speed.',
  },
  'Problems on Ages': {
    icon: Users,
    description: 'Present ages, ratios, and ages years ago or later.',
  },
  'Permutations & Combinations': {
    icon: Shuffle,
    description: 'Arrangements, selections, and counting principles.',
  },
  Probability: {
    icon: Dices,
    description: 'Coins, dice, cards, and basic probability rules.',
  },
}

const FALLBACK_TOPIC_META = {
  icon: BarChart3,
  description: 'Practice questions for this topic.',
}

export function topicMeta(topic) {
  return TOPIC_META[topic] ?? FALLBACK_TOPIC_META
}

export const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', badgeClass: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300' },
  { value: 'medium', label: 'Medium', badgeClass: 'border-amber-400/30 bg-amber-500/10 text-amber-300' },
  { value: 'hard', label: 'Hard', badgeClass: 'border-rose-400/30 bg-rose-500/10 text-rose-300' },
]

export function difficultyLabel(value) {
  return DIFFICULTIES.find((d) => d.value === value)?.label ?? value
}

export function difficultyBadgeClass(value) {
  return (
    DIFFICULTIES.find((d) => d.value === value)?.badgeClass ??
    'border-white/10 bg-white/5 text-slate-300'
  )
}

export const SET_SIZES = [5, 10, 15]

function assertClient() {
  if (!supabase) throw new Error(NOT_CONFIGURED_MESSAGE)
}

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// Lightweight metadata for building the topic list and counts.
export async function fetchQuestionIndex() {
  assertClient()
  const { data, error } = await supabase
    .from('questions')
    .select('id, topic, difficulty')
    .eq('is_active', true)

  if (error) throw error
  return data ?? []
}

export function buildTopicSummaries(index) {
  const map = new Map()

  for (const row of index) {
    if (!map.has(row.topic)) {
      map.set(row.topic, { topic: row.topic, total: 0, easy: 0, medium: 0, hard: 0 })
    }
    const summary = map.get(row.topic)
    summary.total += 1
    if (summary[row.difficulty] !== undefined) summary[row.difficulty] += 1
  }

  const order = Object.keys(TOPIC_META)
  return [...map.values()].sort((a, b) => {
    const ai = order.indexOf(a.topic)
    const bi = order.indexOf(b.topic)
    if (ai !== -1 && bi !== -1) return ai - bi
    if (ai !== -1) return -1
    if (bi !== -1) return 1
    return a.topic.localeCompare(b.topic)
  })
}

// Fetch a shuffled practice set. Filters are optional ("all" = no filter).
export async function fetchPracticeQuestions({ topic, difficulty, count } = {}) {
  assertClient()

  let query = supabase
    .from('questions')
    .select('id, topic, difficulty, question, options, correct_option, explanation')
    .eq('is_active', true)
    .order('slug', { ascending: true })

  if (topic) query = query.eq('topic', topic)
  if (difficulty) query = query.eq('difficulty', difficulty)

  const { data, error } = await query
  if (error) throw error

  const all = data ?? []
  const limit = Math.max(1, Math.floor(count || 10))
  return shuffle(all).slice(0, limit)
}

export async function saveAttempt({ score, total, answers, durationSeconds }) {
  assertClient()

  const { data, error } = await supabase
    .from('aptitude_attempts')
    .insert({
      score,
      total,
      answers,
      duration_seconds: durationSeconds,
    })
    .select('id')
    .single()

  if (error) throw error
  return data
}

export async function fetchAttempts(limit = 100) {
  assertClient()

  let query = supabase
    .from('aptitude_attempts')
    .select('id, score, total, answers, duration_seconds, created_at')
    .order('created_at', { ascending: false })

  if (limit) query = query.limit(limit)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function fetchAttemptReview(attemptId) {
  assertClient()

  const { data: attempt, error } = await supabase
    .from('aptitude_attempts')
    .select('id, score, total, answers, duration_seconds, created_at')
    .eq('id', attemptId)
    .maybeSingle()

  if (error) throw error
  if (!attempt) return null

  const ids = [...new Set((attempt.answers ?? []).map((a) => a.question_id).filter(Boolean))]

  let questionsById = {}
  if (ids.length > 0) {
    const { data: questions, error: questionsError } = await supabase
      .from('questions')
      .select('id, question, options, correct_option, explanation, topic, difficulty')
      .in('id', ids)

    if (questionsError) throw questionsError
    questionsById = Object.fromEntries((questions ?? []).map((q) => [q.id, q]))
  }

  return { attempt, questionsById }
}

export function scorePercent(score, total) {
  if (!total) return 0
  return Math.round((score / total) * 100)
}

export function formatDuration(totalSeconds) {
  if (totalSeconds === null || totalSeconds === undefined) return '—'
  const seconds = Math.max(0, Math.round(Number(totalSeconds)))
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  if (minutes === 0) return `${rest}s`
  return `${minutes}m ${String(rest).padStart(2, '0')}s`
}

export function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

export function formatAttemptDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatShortDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function attemptTopics(attempt) {
  const topics = [...new Set((attempt.answers ?? []).map((a) => a.topic).filter(Boolean))]
  if (topics.length === 0) return 'Mixed practice'
  if (topics.length <= 2) return topics.join(' · ')
  return `${topics[0]} +${topics.length - 1} more`
}

// Build the practice URL for repeating the same mix of topic/difficulty.
export function retakeSearch(attempt) {
  const answers = attempt.answers ?? []
  const topics = [...new Set(answers.map((a) => a.topic).filter(Boolean))]
  const difficulties = [...new Set(answers.map((a) => a.difficulty).filter(Boolean))]
  const params = new URLSearchParams()

  if (topics.length === 1) params.set('topic', topics[0])
  if (difficulties.length === 1) params.set('difficulty', difficulties[0])
  params.set('count', String(attempt.total))
  return params.toString()
}

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`
}

export function computeStreak(attempts) {
  const days = new Set()
  for (const attempt of attempts) {
    const date = new Date(attempt.created_at)
    if (!Number.isNaN(date.getTime())) days.add(localDateKey(date))
  }
  if (days.size === 0) return 0

  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)

  // A streak stays alive if you practiced today or yesterday.
  if (!days.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1)

  let streak = 0
  while (days.has(localDateKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function summarizeAttempts(attempts = []) {
  const sessions = attempts.length
  const questionsSolved = attempts.reduce((sum, a) => sum + (a.total || 0), 0)
  const totalCorrect = attempts.reduce((sum, a) => sum + (a.score || 0), 0)
  const averageScore = questionsSolved ? Math.round((totalCorrect / questionsSolved) * 100) : null
  const bestScore = sessions
    ? Math.max(...attempts.map((a) => scorePercent(a.score, a.total)))
    : null

  return {
    sessions,
    questionsSolved,
    totalCorrect,
    averageScore,
    bestScore,
    streak: computeStreak(attempts),
  }
}

export function summarizeTopics(attempts = []) {
  const map = new Map()

  for (const attempt of attempts) {
    for (const item of attempt.answers ?? []) {
      if (!item?.topic) continue
      if (!map.has(item.topic)) {
        map.set(item.topic, { topic: item.topic, total: 0, correct: 0 })
      }
      const row = map.get(item.topic)
      row.total += 1
      if (item.is_correct) row.correct += 1
    }
  }

  return [...map.values()]
    .map((row) => ({ ...row, accuracy: scorePercent(row.correct, row.total) }))
    .sort((a, b) => b.total - a.total || a.topic.localeCompare(b.topic))
}
