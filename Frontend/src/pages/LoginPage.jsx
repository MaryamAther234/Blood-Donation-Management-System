import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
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
      <div className="login-shell">
        <aside className="login-aside">
          <div>
            <p className="login-aside__brand">Blood Bank</p>
            <p className="login-aside__system">Donation Management System</p>
          </div>
          <div className="login-aside__footer">
            <p className="login-aside__copy">
              Staff portal for donors, blood units, lab tests, hospital
              requests, and transfusions.
            </p>
            <ul className="login-aside__roles">
              <li>Manager</li>
              <li>Nurse</li>
              <li>Lab Technician</li>
              <li>Receptionist</li>
            </ul>
          </div>
        </aside>

        <div className="login-panel">
          <div className="login-panel__scroll">
            <Link to="/" className="login-back">
              ← Back to home
            </Link>

            <div className="login-brand">
              <p className="login-brand__tag">Staff portal</p>
              <h1>Sign in</h1>
              <p className="login-brand__copy">
                Use your username and password from the Users table, or pick a
                demo account below.
              </p>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
              <label className="field">
                <span>Username</span>
                <input
                  type="text"
                  name="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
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
                  placeholder="Password"
                  autoComplete="current-password"
                  required
                />
              </label>

              {error && <p className="login-error">{error}</p>}

              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <div className="demo-accounts">
              <p className="demo-accounts__title">Demo accounts</p>
              <div className="demo-accounts__grid">
                {DEMO_USERS.map((account) => (
                  <button
                    key={account.username}
                    type="button"
                    className="demo-chip"
                    onClick={() => fillDemo(account)}
                  >
                    <strong>{account.role}</strong>
                    <span>Use demo login</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
