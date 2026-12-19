import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import BrandMark from '../components/ui/BrandMark'
import { DEMO_USERS, ROLE_HOME } from '../constants/roles'
import { useAuth } from '../hooks/useAuth'

function LoginPage() {
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to={ROLE_HOME[user.role]} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const result = await login(username, password)
    setSubmitting(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    navigate(result.home, { replace: true })
  }

  const fillDemo = (account) => {
    setUsername(account.username)
    setPassword(account.password)
    setError('')
  }

  return (
    <div className="login-page">
      <aside className="login-rack">
        <Link to="/" className="landing-logo">
          <BrandMark />
          Blood Bank
        </Link>

        <div className="login-rack__stand">
          <div className="login-rack__tubes" role="group" aria-label="Demo accounts">
            {DEMO_USERS.map((account) => (
              <button
                key={account.username}
                type="button"
                className="tube"
                data-role={account.role}
                aria-label={`Use the ${account.role} demo login`}
                aria-pressed={username.trim() === account.username}
                onClick={() => fillDemo(account)}
              >
                <span className="tube__cap" />
                <span className="tube__glass">
                  <span className="tube__blood" />
                  <span className="tube__label">{account.role}</span>
                </span>
              </button>
            ))}
          </div>
          <span className="login-rack__bar" aria-hidden="true" />
        </div>

        <p className="login-rack__note">
          Just looking around? Pick a tube to fill in that role’s demo login.
        </p>
      </aside>

      <main className="login-panel">
        <form className="login-form" onSubmit={handleSubmit}>
          <h1>Sign in</h1>
          <p className="login-form__copy">Use your staff username and password.</p>

          <label className="field">
            <span>Username</span>
            <input
              type="text"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary btn-primary--lg" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
          <Link to="/" className="login-back">
            Back to home
          </Link>
        </form>
      </main>
    </div>
  )
}

export default LoginPage
