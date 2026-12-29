import Logo from './Logo.jsx'

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <section className="grid-backdrop relative overflow-hidden py-16 sm:py-24">
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[560px] -translate-x-1/2 rounded-full bg-electric-600/20 blur-[110px]" />

      <div className="relative mx-auto w-full max-w-md px-5 sm:px-0">
        <div className="mb-7 flex justify-center">
          <Logo />
        </div>

        <div className="rounded-2xl border border-white/10 bg-navy-900/90 p-6 shadow-2xl shadow-black/40 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-slate-400">{subtitle}</p>}

          <div className="mt-7">{children}</div>
        </div>

        {footer && <div className="mt-6 text-center text-sm text-slate-400">{footer}</div>}
      </div>
    </section>
  )
}
