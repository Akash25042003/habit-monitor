import { FirebaseError } from 'firebase/app'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import { useAuth } from '../hooks/useAuth.js'

function authMessage(error) {
  if (!(error instanceof FirebaseError)) return 'We could not send the reset email. Please try again.'
  if (error.code === 'auth/invalid-email') return 'Enter a valid email address.'
  if (error.code === 'auth/network-request-failed') return 'Network error. Check your connection and try again.'
  return error.message
}

export default function ForgotPasswordPage() {
  const { user, sendResetEmail } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/overview" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await sendResetEmail(email.trim())
      setSent(true)
    } catch (resetError) {
      if (resetError instanceof FirebaseError && resetError.code === 'auth/user-not-found') setSent(true)
      else setError(authMessage(resetError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Reset your password"
      description={sent ? 'If an account exists for that email, a password reset link is on its way.' : 'Enter the email associated with your account and we’ll send you a reset link.'}
      footer={<>Remembered your password? <Link to="/sign-in">Back to sign in</Link></>}
    >
      {!sent && (
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span>Email address</span>
            <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          </label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="button-primary auth-submit" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send reset link'}</button>
        </form>
      )}
    </AuthLayout>
  )
}
