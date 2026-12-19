import { Link } from 'react-router-dom'
import { NavIcon } from '../../constants/navIcons'

function StatCard({ label, value, to }) {
  return (
    <Link className="stat-card" to={`../${to}`}>
      <span className="stat-card__icon">
        <NavIcon name={to} />
      </span>
      <span className="stat-value">{value}</span>
      <span className="stat-card__label">{label}</span>
    </Link>
  )
}

export default StatCard
