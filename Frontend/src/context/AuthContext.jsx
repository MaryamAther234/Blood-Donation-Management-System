import { useMemo, useState } from 'react'
import { DEMO_USERS, ROLE_HOME } from '../constants/roles'
import { AuthContext } from './auth-context'

const STORAGE_KEY = 'bdms_auth_user'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const login = (email, password) => {
    const match = DEMO_USERS.find(
      (account) =>
        account.email.toLowerCase() === email.trim().toLowerCase() &&
        account.password === password,
    )

    if (!match) {
      return { ok: false, message: 'Invalid email or password.' }
    }

    const sessionUser = {
      email: match.email,
      name: match.name,
      role: match.role,
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser))
    setUser(sessionUser)
    return { ok: true, user: sessionUser, home: ROLE_HOME[match.role] }
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
