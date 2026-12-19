import { LoadingState } from '../ui/ListState'
import { toneOf } from '../../constants/statusTones'

/** One bar split by status, with the counts listed below it. */
function StatusBreakdown({ title, list, field, order, emptyText }) {
  const parts = order
    .map((status) => ({
      status,
      count: list.data.filter((row) => row[field] === status).length,
    }))
    .filter((part) => part.count > 0)
  const ready = !list.loading && !list.error

  return (
    <section className="page-section">
      <div className="panel-head">
        <h2>{title}</h2>
      </div>
      {list.loading && <LoadingState>Counting...</LoadingState>}
      {list.error && <p className="status-message error">{list.error}</p>}
      {ready && parts.length === 0 && <p className="status-message">{emptyText}</p>}
      {ready && parts.length > 0 && (
        <>
          <div className="breakdown__bar" aria-hidden="true">
            {parts.map((part) => (
              <span
                key={part.status}
                data-tone={toneOf(part.status)}
                style={{ flexGrow: part.count }}
              />
            ))}
          </div>
          <dl className="breakdown__list">
            {parts.map((part) => (
              <div key={part.status} data-tone={toneOf(part.status)}>
                <dt>{part.status}</dt>
                <dd>{part.count}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  )
}

export default StatusBreakdown
