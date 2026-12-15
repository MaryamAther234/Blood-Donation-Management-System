import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import { ROLE_NAV } from '../../constants/roles'
import { useAuth } from '../../hooks/useAuth'

const STORAGE_KEY = 'bdms_sidebar_collapsed'

function titleFromPath(role, pathname) {
  const segment = pathname.split('/').filter(Boolean).pop() || 'dashboard'
  const match = (ROLE_NAV[role] || []).find((item) => item.path === segment)
  if (match) return match.label
  return 'Dashboard'
}

function DashboardLayout() {
  const { user } = useAuth()
  const location = useLocation()
  const title = titleFromPath(user.role, location.pathname)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0')
    } catch {
      // ignore storage failures
    }
  }, [collapsed])

  return (
    <div className={`dashboard${collapsed ? ' dashboard--collapsed' : ''}`}>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((current) => !current)}
      />
      <main className="main-content">
        <header className="main-header">
          <div>
            <p className="main-header__eyebrow">{user.role} workspace</p>
            <h1>{title}</h1>
            <p>Signed in as {user.name}</p>
          </div>
          <div className="main-header__badge">{user.role}</div>
        </header>
        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout
