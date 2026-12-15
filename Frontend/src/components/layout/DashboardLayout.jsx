import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import { ROLE_NAV } from '../../constants/roles'
import { useAuth } from '../../hooks/useAuth'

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

  return (
    <div className="dashboard">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <div>
            <p className="main-header__eyebrow">{user.role} workspace</p>
            <h1>{title}</h1>
            <p>Signed in as {user.name}</p>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout
