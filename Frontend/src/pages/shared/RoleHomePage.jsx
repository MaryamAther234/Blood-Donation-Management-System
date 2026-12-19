import StatCard from '../../components/ui/StatCard'

function statValue(list) {
  if (list.error) return 'N/A'
  return list.loading ? '—' : list.data.length
}

function RoleHomePage({ description, stats, children }) {
  return (
    <div className="role-home">
      <p className="role-home__intro">{description}</p>
      <section className={`stats stats--${stats.length}`} aria-label="Totals">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={statValue(stat.list)}
            to={stat.to}
          />
        ))}
      </section>
      {children}
    </div>
  )
}

export default RoleHomePage
