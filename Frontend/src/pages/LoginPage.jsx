import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { DEMO_USERS, ROLE_HOME } from '../constants/roles'
import { useAuth } from '../hooks/useAuth'

function LoginPage() {
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState(DEMO_USERS[0].email)
  const [password, setPassword] = useState(DEMO_USERS[0].password)
  const [error, setError] = useState('')

  if (isAuthenticated) {
    return <Navigate to={ROLE_HOME[user.role]} replace />
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    const result = login(email, password)
    if (!result.ok) {
      setError(result.message)
      return
    }
    navigate(result.home, { replace: true })
  }

  const fillDemo = (account) => {
    setEmail(account.email)
    setPassword(account.password)
    setError('')
  }

  return (
    <div className="login-page">
      <div className="login-panel">
        <div className="login-brand">
          <p className="login-brand__tag">Blood Donation Management</p>
          <h1>Sign in to continue</h1>
          <p className="login-brand__copy">
            Use a demo account for your role. JWT login will replace this once
            the backend auth API is ready.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="btn-primary">
            Sign in
          </button>
        </form>

        <div className="demo-accounts">
          <p className="demo-accounts__title">Demo accounts</p>
          <div className="demo-accounts__grid">
            {DEMO_USERS.map((account) => (
              <button
                key={account.email}
                type="button"
                className="demo-chip"
                onClick={() => fillDemo(account)}
              >
                <strong>{account.role}</strong>
                <span>{account.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
