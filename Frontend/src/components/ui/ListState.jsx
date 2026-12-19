import BloodBag from './BloodBag'

export function LoadingState({ children }) {
  return (
    <p className="status-message status-message--loading" role="status">
      <span className="drip" aria-hidden="true" />
      {children}
    </p>
  )
}

export function EmptyState({ children }) {
  return (
    <div className="empty-state">
      <BloodBag level={0.06} />
      <p className="status-message">{children}</p>
    </div>
  )
}
