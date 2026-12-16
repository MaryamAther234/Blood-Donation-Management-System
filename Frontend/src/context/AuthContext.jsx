import { useMemo, useState } from 'react'
import { ROLES, ROLE_HOME } from '../constants/roles'
import { loginRequest } from '../services/api'
import { AuthContext } from './auth-context'

const STORAGE_KEY = 'bdms_auth_user'

// Role names stored in the database -> role names used by the frontend
const ROLE_FROM_API = {
  manager: ROLES.MANAGER,
  nurse: ROLES.NURSE,
  lab_technician: ROLES.LAB,
  reception: ROLES.RECEPTIONIST,
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const stored = raw ? JSON.parse(raw) : null
    // A session without a token (old demo login) is not valid any more
    return stored && stored.token ? stored : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const login = async (username, password) => {
    try {
      const data = await loginRequest(username.trim(), password)
      const role = ROLE_FROM_API[data.user.Role]

      if (!role) {
        return { ok: false, message: 'This account has an unknown role.' }
      }

      const sessionUser = {
        username: data.user.Username,
        name: data.user.Name || data.user.Username,
        role,
        token: data.token,
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser))
      setUser(sessionUser)
      return { ok: true, user: sessionUser, home: ROLE_HOME[role] }
    } catch (error) {
      const message =
        error instanceof TypeError
          ? 'Cannot reach the server. Is the backend running?'
          : error.message
      return { ok: false, message }
    }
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
