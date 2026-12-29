import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Loader2, MailCheck } from 'lucide-react'
import AuthShell from '../components/AuthShell.jsx'
import Button from '../components/Button.jsx'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/authContext.js'
import { getAuthErrorMessage } from '../lib/authErrors.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Signup() {
  const { user, loading, isConfigured, signUp, resendConfirmation } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [pendingEmail, setPendingEmail] = useState('')
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => ({ ...current, [name]: undefined }))
  }

  const validate = () => {
    const errors = {}
    if (!form.fullName.trim()) {
      errors.fullName = 'Please enter your full name.'
    }
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }
    if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.'
    }
    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.'
    }
    return errors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSubmitting(true)
    try {
      const data = await signUp({
        email: form.email,
        password: form.password,
        fullName: form.fullName,
      })

      if (data.session) {
        navigate('/dashboard', { replace: true })
      } else {
        setPendingEmail(form.email.trim())
      }
    } catch (err) {
      setFormError(getAuthErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleResend = async () => {
    setResending(true)
    setResendMessage('')
    try {
      await resendConfirmation(pendingEmail)
      setResendMessage('Confirmation email sent again. Please check your inbox.')
    } catch (err) {
      setResendMessage(getAuthErrorMessage(err))
    } finally {
      setResending(false)
    }
  }

  if (pendingEmail) {
    return (
      <AuthShell
        title="Check your inbox"
        subtitle="One quick step to activate your PlacementPilot account."
        footer={
          <>
            Already confirmed?{' '}
            <Link to="/login" className="font-semibold text-electric-400 hover:text-electric-300">
              Log in
            </Link>
          </>
        }
      >
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-electric-400/30 bg-electric-500/10 text-electric-400">
            <MailCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="mt-5 text-sm leading-relaxed text-slate-300">
            We sent a confirmation link to{' '}
            <span className="font-semibold text-white">{pendingEmail}</span>. Click the link in
            that email to activate your account, then log in.
          </p>
          <p className="mt-3 text-xs text-slate-500">
            Can&apos;t find it? Check your spam folder or resend the email below.
          </p>

          {resendMessage && (
            <p role="status" className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-300">
              {resendMessage}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3">
            <Button to="/login" className="w-full">
              Go to Login
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              className="w-full"
              onClick={handleResend}
              disabled={resending}
            >
              {resending ? 'Sending…' : 'Resend confirmation email'}
            </Button>
          </div>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Create your free account"
      subtitle="Start your placement preparation journey in under a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-electric-400 hover:text-electric-300">
            Log in
          </Link>
        </>
      }
    >
      {!isConfigured && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-xs text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env.local</code>, then restart the dev server.
          </p>
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <FormField
          id="signup-name"
          name="fullName"
          type="text"
          label="Full name"
          placeholder="Ram"
          autoComplete="name"
          value={form.fullName}
          onChange={handleChange}
          error={fieldErrors.fullName}
          disabled={submitting}
          required
        />
        <FormField
          id="signup-email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
          disabled={submitting}
          required
        />
        <FormField
          id="signup-password"
          name="password"
          type="password"
          label="Password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
          hint="Use at least 8 characters with a mix of letters and numbers."
          disabled={submitting}
          required
        />
        <FormField
          id="signup-confirm-password"
          name="confirmPassword"
          type="password"
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
          disabled={submitting}
          required
        />

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-400/30 bg-red-400/10 p-3.5 text-sm text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{formError}</p>
          </div>
        )}

        <Button type="submit" className="w-full" disabled={submitting || !isConfigured}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Creating account…
            </>
          ) : (
            <>
              Create free account
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <p className="text-center text-xs text-slate-500">
          By creating an account you agree to our{' '}
          <Link to="/terms" className="text-slate-400 underline hover:text-white">
            Terms
          </Link>{' '}
          and{' '}
          <Link to="/privacy" className="text-slate-400 underline hover:text-white">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthShell>
  )
}
