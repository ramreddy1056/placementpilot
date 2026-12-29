import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react'
import Button from '../components/Button.jsx'
import { useAuth } from '../context/authContext.js'

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function Profile() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  const fullName = profile?.full_name || user?.user_metadata?.full_name || 'Student'
  const email = profile?.email || user?.email || '—'
  const joined = profile?.created_at || user?.created_at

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
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-electric-600/15 blur-[110px]" />

      <div className="relative mx-auto max-w-3xl px-5 sm:px-8">
        <Button to="/dashboard" variant="ghost" size="sm" className="-ml-3">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Dashboard
        </Button>

        <div className="mt-6 rounded-2xl border border-white/10 bg-navy-900/90 p-6 shadow-2xl shadow-black/30 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-electric-500 to-electric-600 text-2xl font-bold text-white">
                {fullName.trim().charAt(0).toUpperCase() || 'S'}
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">{fullName}</h1>
                <p className="mt-1 text-sm text-slate-400">Student account</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={handleSignOut} disabled={signingOut}>
              {signingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              Logout
            </Button>
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                Full name
              </dt>
              <dd className="mt-2 text-sm font-medium text-white">{fullName}</dd>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Email
              </dt>
              <dd className="mt-2 break-all text-sm font-medium text-white">{email}</dd>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Member since
              </dt>
              <dd className="mt-2 text-sm font-medium text-white">{formatDate(joined)}</dd>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Account status
              </dt>
              <dd className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Active &amp; secured
              </dd>
            </div>
          </dl>

          <p className="mt-6 text-xs text-slate-500">
            Profile editing (target role, graduation year, and preparation goals) is planned for a
            later day.
          </p>
        </div>
      </div>
    </section>
  )
}
