function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <h3>{label}</h3>
      <p className="stat-value">{value}</p>
    </div>
  )
}

export default StatCard
