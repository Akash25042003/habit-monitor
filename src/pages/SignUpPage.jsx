import { FirebaseError } from 'firebase/app'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import { useAuth } from '../hooks/useAuth.js'

function authMessage(error) {
  if (!(error instanceof FirebaseError)) return 'We could not create your account. Please try again.'
  if (error.code === 'auth/email-already-in-use') return 'An account already exists for this email. Try signing in instead.'
  if (error.code === 'auth/weak-password') return 'Choose a stronger password with at least 6 characters.'
  if (error.code === 'auth/invalid-email') return 'Enter a valid email address.'
  if (error.code === 'auth/network-request-failed') return 'Network error. Check your connection and try again.'
  return error.message
}

export default function SignUpPage() {
  const { user, signUp } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  if (user) return <Navigate to="/overview" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      await signUp(name.trim(), email.trim(), password)
      navigate('/overview', { replace: true })
    } catch (signUpError) {
      setError(authMessage(signUpError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Start building better habits"
      title="Create your account"
      description="Your routines and progress will be securely synced to your account."
      footer={<>Already have an account? <Link to="/sign-in">Sign in</Link></>}
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span>Your name</span>
          <input type="text" autoComplete="name" required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="Jordan Davis" />
        </label>
        <label className="auth-field">
          <span>Email address</span>
          <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        </label>
        <label className="auth-field">
          <span>Password</span>
          <input type="password" autoComplete="new-password" minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" />
        </label>
        <label className="auth-field">
          <span>Confirm password</span>
          <input type="password" autoComplete="new-password" minLength={6} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your password again" />
        </label>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <button className="button-primary auth-submit" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthLayout>
  )
}
