import GroupChip from '../ui/GroupChip'
import { LoadingState } from '../ui/ListState'
import { SHELF_LIFE_DAYS } from '../../constants/fieldRules'
import { todayText } from '../../utils/validation'

const DAY_MS = 24 * 60 * 60 * 1000

function daysLeft(expiry) {
  return Math.round((Date.parse(expiry) - Date.parse(todayText())) / DAY_MS)
}

function leftText(days) {
  if (days < 0) return `${-days} day${days === -1 ? '' : 's'} past expiry`
  if (days === 0) return 'Expires today'
  return `${days} day${days === 1 ? '' : 's'} left`
}

/** Available units that expire soonest. */
function UseFirstList({ list }) {
  const units = list.data
    .filter((row) => row.Status === 'Available' && row.Expiry_Date)
    .map((row) => ({ ...row, days: daysLeft(String(row.Expiry_Date).slice(0, 10)) }))
    .sort((a, b) => a.days - b.days)
    .slice(0, 5)

  return (
    <section className="page-section">
      <div className="panel-head">
        <h2>Use these first</h2>
        <p>Available units closest to expiry</p>
      </div>
      {list.loading && <LoadingState>Checking dates...</LoadingState>}
      {list.error && <p className="status-message error">{list.error}</p>}
      {!list.loading && !list.error && units.length === 0 && (
        <p className="status-message">No available units in stock.</p>
      )}
      {units.length > 0 && (
        <ul className="use-first">
          {units.map((unit) => (
            <li key={unit.Unit_ID} className={unit.days <= 7 ? 'is-urgent' : undefined}>
              <GroupChip group={unit.Blood_Group} />
              <span className="cell-id">{unit.Unit_ID}</span>
              <span className="use-first__track" aria-hidden="true">
                <span
                  style={{
                    width: `${Math.max(0, Math.min(1, unit.days / SHELF_LIFE_DAYS)) * 100}%`,
                  }}
                />
              </span>
              <span className="use-first__days">{leftText(unit.days)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default UseFirstList
