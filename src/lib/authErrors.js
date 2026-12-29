export function getAuthErrorMessage(error) {
  const message = error?.message ?? ''
  const lower = message.toLowerCase()

  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please try again.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address using the link we sent you, then log in.'
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Try logging in instead.'
  }
  if (lower.includes('password should be at least')) {
    return 'Password must be at least 6 characters long.'
  }
  if (
    lower.includes('unable to validate email') ||
    lower.includes('invalid email') ||
    (lower.includes('email') && lower.includes('invalid'))
  ) {
    return 'Please enter a valid email address.'
  }
  if (lower.includes('rate limit') || lower.includes('too many')) {
    return 'Too many attempts. Please wait a minute and try again.'
  }

  return message || 'Something went wrong. Please try again.'
}
