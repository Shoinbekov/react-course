import { useState } from 'react'
import { Link } from 'react-router-dom'
import FormField from '../components/FormField'

// Placeholder for future authentication: validation and layout only, nothing is sent anywhere.
function validate({ email, password }) {
  const errors = {}
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email address.'
  if (password.length < 6) errors.password = 'Password must be at least 6 characters.'
  return errors
}

export default function LoginPage() {
  const [values, setValues] = useState({ email: '', password: '' })
  const [submitted, setSubmitted] = useState(false)
  const errors = validate(values)
  const hasErrors = Object.keys(errors).length > 0

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <section className="login-page">
      <form className="panel login-form" onSubmit={handleSubmit} noValidate>
        <h1>Log in</h1>
        <p className="muted">Authentication is not connected yet. This form only checks the input.</p>

        <FormField label="Email" error={submitted ? errors.email : undefined}>
          <input
            type="email"
            name="email"
            className="field__control"
            value={values.email}
            onChange={handleChange}
            autoComplete="email"
          />
        </FormField>

        <FormField label="Password" error={submitted ? errors.password : undefined}>
          <input
            type="password"
            name="password"
            className="field__control"
            value={values.password}
            onChange={handleChange}
            autoComplete="current-password"
          />
        </FormField>

        <button type="submit" className="btn login-form__submit">
          Log in
        </button>

        {submitted && !hasErrors && (
          <div className="notice notice--success">Form is valid. Real login will be added later.</div>
        )}

        <p className="muted">
          No account? <Link to="/">Back to home</Link>
        </p>
      </form>
    </section>
  )
}
