import { Link } from 'react-router-dom'
import BloodBag from '../ui/BloodBag'
import { LoadingState } from '../ui/ListState'
import { countByGroup, displayGroup } from '../../constants/blood'
import { BLOOD_GROUPS } from '../../constants/options'

/** Eight bags on a rail, filled by how many rows each blood group has. */
function GroupShelf({ title, note, list, noun, to, linkState }) {
  const counts = countByGroup(list.data)
  const max = Math.max(1, ...Object.values(counts))

  return (
    <section className="page-section shelf">
      <div className="panel-head">
        <h2>{title}</h2>
        <p>{note}</p>
      </div>

      {list.loading && <LoadingState>Hanging the bags...</LoadingState>}
      {list.error && <p className="status-message error">{list.error}</p>}
      {!list.loading && !list.error && (
        <ul className="shelf__rail">
          {BLOOD_GROUPS.map((group, index) => {
            const count = counts[group] || 0
            const text = `${count} ${noun}${count === 1 ? '' : 's'}`
            return (
              <li key={group} style={{ '--i': index }}>
                <Link
                  to={`../${to}`}
                  state={{ ...linkState, bloodGroup: group }}
                  className={`shelf__item${count ? '' : ' shelf__item--empty'}`}
                  aria-label={`${displayGroup(group)}: ${text}`}
                >
                  <BloodBag group={group} level={(count / max) * 0.9} />
                  <span className="shelf__count">{count || 'None'}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default GroupShelf
