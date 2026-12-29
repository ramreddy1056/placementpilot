import { ArrowLeft, Construction } from 'lucide-react'
import Button from '../components/Button.jsx'

export default function PlaceholderPage({ title, description, phase }) {
  return (
    <section className="grid-backdrop relative overflow-hidden py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-electric-600/15 blur-[100px]" />

      <div className="relative mx-auto max-w-xl px-5 text-center sm:px-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-electric-400/30 bg-electric-500/10 text-electric-400">
          <Construction className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
          {phase}
        </p>
        <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{title}</h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">{description}</p>

        <div className="mt-9 flex justify-center">
          <Button to="/" variant="secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Button>
        </div>

        <p className="mt-8 text-xs text-slate-500">
          This is a placeholder route — this feature is not built yet, and no payment is collected.
        </p>
      </div>
    </section>
  )
}
