import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import { useAuth } from '../hooks/useAuth'
import { isFirebaseConfigured } from '../firebase'
import { getAuthErrorMessage } from '../services/authService'

function validate({ email, password }) {
  const errors = {}
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Enter your password.'
  return errors
}

export default function LoginPage() {
  const { user, login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState(null)
  const errors = validate(values)
  const hasErrors = Object.keys(errors).length > 0

  // Where to go after login: the page the user wanted, or the profile.
  const target = location.state?.from || '/profile'

  if (user) return <Navigate to="/profile" replace />

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    if (hasErrors) return
    setSubmitting(true)
    setAuthError(null)
    try {
      await login(values.email.trim(), values.password)
      navigate(target, { replace: true })
    } catch (error) {
      setAuthError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGoogle() {
    setAuthError(null)
    setSubmitting(true)
    try {
      await loginWithGoogle()
      navigate(target, { replace: true })
    } catch (error) {
      setAuthError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="login-page">
      <form className="panel login-form" onSubmit={handleSubmit} noValidate>
        <h1>Log in</h1>
        {!isFirebaseConfigured && (
          <div className="notice notice--error">Firebase is not configured. Check your .env.local file.</div>
        )}
        {authError && <div className="notice notice--error">{authError}</div>}

        <FormField label="Email" error={submitted ? errors.email : undefined}>
          <input type="email" name="email" className="field__control" value={values.email} onChange={handleChange} autoComplete="email" />
        </FormField>

        <FormField label="Password" error={submitted ? errors.password : undefined}>
          <input type="password" name="password" className="field__control" value={values.password} onChange={handleChange} autoComplete="current-password" />
        </FormField>

        <button type="submit" className="btn login-form__submit" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>

        <button type="button" className="btn btn--ghost" onClick={handleGoogle} disabled={submitting}>
          Sign in with Google
        </button>

        <p className="muted">
          No account? <Link to="/signup">Sign up</Link>
        </p>
      </form>
    </section>
  )
}
