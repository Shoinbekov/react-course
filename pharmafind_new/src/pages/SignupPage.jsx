import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import { useAuth } from '../hooks/useAuth'
import { getAuthErrorMessage } from '../services/authService'

function validate({ email, password, confirmPassword }) {
  const errors = {}
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email address.'
  if (password.length < 6) errors.password = 'Password must be at least 6 characters.'
  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

export default function SignupPage() {
  const { user, signup } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '', password: '', confirmPassword: '' })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState(null)
  const errors = validate(values)
  const hasErrors = Object.keys(errors).length > 0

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
      await signup(values.email.trim(), values.password)
      navigate('/profile', { replace: true })
    } catch (error) {
      setAuthError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="login-page">
      <form className="panel login-form" onSubmit={handleSubmit} noValidate>
        <h1>Sign up</h1>
        {authError && <div className="notice notice--error">{authError}</div>}

        <FormField label="Email" error={submitted ? errors.email : undefined}>
          <input type="email" name="email" className="field__control" value={values.email} onChange={handleChange} autoComplete="email" />
        </FormField>

        <FormField label="Password" hint="At least 6 characters" error={submitted ? errors.password : undefined}>
          <input type="password" name="password" className="field__control" value={values.password} onChange={handleChange} autoComplete="new-password" />
        </FormField>

        <FormField label="Confirm password" error={submitted ? errors.confirmPassword : undefined}>
          <input type="password" name="confirmPassword" className="field__control" value={values.confirmPassword} onChange={handleChange} autoComplete="new-password" />
        </FormField>

        <button type="submit" className="btn login-form__submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>

        <p className="muted">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </section>
  )
}
