import { NavLink, useNavigate } from 'react-router-dom'
import { ROLE_NAV } from '../../constants/roles'
import { useAuth } from '../../hooks/useAuth'

function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const items = ROLE_NAV[user.role] || []

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar__top">
        <h2 className="sidebar__brand">Blood Bank</h2>
        <p className="sidebar__role">{user.role}</p>
      </div>

      <nav className="sidebar__nav">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar__link${isActive ? ' sidebar__link--active' : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <p className="sidebar__user">{user.name}</p>
        <button type="button" className="sidebar__logout" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
