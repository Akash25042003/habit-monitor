import { FirebaseError } from 'firebase/app'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import { useAuth } from '../hooks/useAuth.js'

function authMessage(error) {
  if (!(error instanceof FirebaseError)) return 'We could not sign you in. Please try again.'
  if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') return 'Email or password is incorrect.'
  if (error.code === 'auth/too-many-requests') return 'Too many attempts. Please wait a moment and try again.'
  if (error.code === 'auth/network-request-failed') return 'Network error. Check your connection and try again.'
  return error.message
}

export default function SignInPage() {
  const { user, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  if (user) return <Navigate to="/overview" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      navigate(location.state?.from?.pathname || '/overview', { replace: true })
    } catch (signInError) {
      setError(authMessage(signInError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to Habitly"
      description="Pick up where you left off and keep your momentum going."
      footer={<>New to Habitly? <Link to="/sign-up">Create an account</Link></>}
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span>Email address</span>
          <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        </label>
        <label className="auth-field">
          <span>Password</span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
        </label>
        <div className="auth-inline-link"><Link to="/forgot-password">Forgot password?</Link></div>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <button className="button-primary auth-submit" type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </AuthLayout>
  )
}
