import { NavLink, useNavigate } from 'react-router-dom'
import { ROLE_NAV } from '../../constants/roles'
import { NavIcon } from '../../constants/navIcons'
import { useAuth } from '../../hooks/useAuth'

function Sidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const items = ROLE_NAV[user.role] || []

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <aside className={`sidebar${collapsed ? ' sidebar--collapsed' : ''}`}>
      <div className="sidebar__top">
        <div className="sidebar__brand-row">
          <div className="sidebar__brand-block">
            <span className="sidebar__mark" aria-hidden="true" />
            {!collapsed && <h2 className="sidebar__brand">Blood Bank</h2>}
          </div>
          <button
            type="button"
            className="sidebar__collapse"
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand' : 'Collapse'}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {collapsed ? (
                <path d="M9 6l6 6-6 6" />
              ) : (
                <path d="M15 6l-6 6 6 6" />
              )}
            </svg>
          </button>
        </div>
        {!collapsed && <p className="sidebar__role">{user.role}</p>}
      </div>

      <nav className="sidebar__nav">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            title={item.label}
            className={({ isActive }) =>
              `sidebar__link${isActive ? ' sidebar__link--active' : ''}`
            }
          >
            <NavIcon name={item.path} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        {!collapsed && <p className="sidebar__user">{user.name}</p>}
        <button
          type="button"
          className="sidebar__logout"
          onClick={handleLogout}
          title="Log out"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" />
          </svg>
          {!collapsed && <span>Log out</span>}
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
