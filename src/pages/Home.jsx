import {
  ArrowRight,
  BarChart3,
  Calculator,
  Check,
  Code2,
  Mic,
  Sparkles,
  Timer,
  Zap,
} from 'lucide-react'
import Button from '../components/Button.jsx'
import DashboardPreview from '../components/DashboardPreview.jsx'

const features = [
  {
    title: 'Aptitude Practice',
    description: 'Sharpen quantitative aptitude with topic-wise practice, instant scoring, and step-by-step explanations.',
    icon: Calculator,
    accent: 'from-electric-500/20 to-electric-600/5 text-electric-400',
  },
  {
    title: 'DSA Preparation',
    description: 'Work through curated data structures and algorithm problems in Java and Python.',
    icon: Code2,
    accent: 'from-sky-500/20 to-sky-600/5 text-sky-400',
  },
  {
    title: 'Mock Interviews',
    description: 'Rehearse technical and HR questions with structured, interview-style practice sessions.',
    icon: Mic,
    accent: 'from-violet-500/20 to-violet-600/5 text-violet-400',
  },
  {
    title: 'Mock Tests',
    description: 'Take timed placement assessments that mirror real campus recruitment rounds.',
    icon: Timer,
    accent: 'from-amber-500/20 to-amber-600/5 text-amber-400',
  },
  {
    title: 'Progress Analytics',
    description: 'See your scores, strengths, and weak topics in one clear performance dashboard.',
    icon: BarChart3,
    accent: 'from-emerald-500/20 to-emerald-600/5 text-emerald-400',
  },
  {
    title: 'Personalized Learning',
    description: 'Focus your study time on the topics that need the most work before your drive.',
    icon: Sparkles,
    accent: 'from-pink-500/20 to-pink-600/5 text-pink-400',
  },
]

const plans = [
  {
    name: 'Free',
    price: '₹0',
    period: '/forever',
    description: 'Everything you need to start preparing seriously.',
    highlights: [
      '10 aptitude questions daily',
      'Limited mock tests',
      'Basic progress dashboard',
    ],
    cta: 'Start Preparing Free',
    featured: false,
  },
  {
    name: 'Pro',
    price: '₹199',
    period: '/month',
    description: 'For students aiming to stand out in campus drives.',
    highlights: [
      'Unlimited aptitude practice',
      'Advanced timed mock tests',
      'Detailed performance analytics',
      'Personalized preparation plans',
    ],
    cta: 'Get Started with Pro',
    featured: true,
  },
]

function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-4 text-base text-slate-400">{subtitle}</p>}
    </div>
  )
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="grid-backdrop pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-electric-600/20 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-20 text-center sm:px-8 sm:pb-28 sm:pt-28">
          <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-electric-400/30 bg-electric-500/10 px-4 py-1.5 text-xs font-semibold text-electric-400">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Your AI-Powered Placement Preparation Partner
          </span>

          <h1 className="animate-fade-up mx-auto mt-7 max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl" style={{ animationDelay: '80ms' }}>
            Your Dream Placement{' '}
            <span className="bg-gradient-to-r from-electric-400 via-electric-500 to-sky-300 bg-clip-text text-transparent">
              Starts Here
            </span>
          </h1>

          <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg" style={{ animationDelay: '160ms' }}>
            Master aptitude, coding, and interviews with one powerful placement preparation platform.
          </p>

          <div className="animate-fade-up mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: '240ms' }}>
            <Button to="/signup" size="lg">
              Start Preparing Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button to="/#features" variant="secondary" size="lg">
              Explore Features
            </Button>
          </div>

          <div className="animate-fade-up mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4 border-t border-white/10 pt-8" style={{ animationDelay: '320ms' }}>
            {[
              { value: '6', label: 'Practice modules' },
              { value: '50', label: 'Aptitude questions' },
              { value: '₹0', label: 'To get started' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-white sm:text-3xl">{stat.value}</p>
                <p className="mt-1 text-xs text-slate-400 sm:text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="Everything in one place"
            title="Built for campus placement success"
            subtitle="Practice the exact skills companies test, then track how far you have come."
          />

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <article
                  key={feature.title}
                  className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-electric-500/40 hover:bg-white/[0.05] hover:shadow-xl hover:shadow-electric-600/10"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.accent}`}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* Dashboard preview */}
      <section className="border-y border-white/10 bg-navy-900/40 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="See your progress"
            title="A dashboard that keeps you accountable"
            subtitle="Understand your strengths and weak spots before the placement drive begins."
          />
          <div className="mt-12">
            <DashboardPreview />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="Simple pricing"
            title="Start free, upgrade when you are ready"
            subtitle="No upfront cost. Pay only if you want unlimited practice and deeper analytics."
          />

          <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl border p-7 transition-all duration-300 ${
                  plan.featured
                    ? 'border-electric-500/60 bg-gradient-to-b from-electric-600/15 to-navy-900 shadow-2xl shadow-electric-600/15'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                {plan.featured && (
                  <span className="absolute -top-3 right-6 rounded-full bg-gradient-to-r from-electric-600 to-electric-500 px-3 py-1 text-xs font-bold text-white">
                    Most popular
                  </span>
                )}
                <p className="text-sm font-semibold uppercase tracking-wider text-electric-400">
                  {plan.name} Plan
                </p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                  <span className="text-sm text-slate-400">{plan.period}</span>
                </div>
                <p className="mt-3 text-sm text-slate-400">{plan.description}</p>

                <ul className="mt-6 space-y-3">
                  {plan.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-electric-400" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>

                <Button
                  to="/signup"
                  variant={plan.featured ? 'primary' : 'secondary'}
                  className="mt-8 w-full"
                >
                  {plan.cta}
                </Button>
              </div>
            ))}
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Pro billing opens after student accounts and payments are live. No payment is collected on this page.
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-20 sm:pb-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-electric-500/30 bg-gradient-to-br from-navy-800 via-navy-900 to-electric-600/20 px-6 py-14 text-center">
            <div className="pointer-events-none absolute -left-16 -bottom-16 h-56 w-56 rounded-full bg-electric-600/25 blur-3xl" />
            <h2 className="relative text-3xl font-bold text-white sm:text-4xl">
              Ready to start your placement journey?
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
              Build consistency today with focused aptitude practice, timed mocks, and clear progress insights.
            </p>
            <div className="relative mt-8">
              <Button to="/signup" size="lg">
                Start Preparing Free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
