import StatCard from '../../components/ui/StatCard'

function RoleHomePage({ heading, description, stats }) {
  return (
    <div className="role-home">
      <section className="page-section role-home__intro">
        <h2>{heading}</h2>
        <p>{description}</p>
      </section>

      {stats?.length > 0 && (
        <section className={`stats stats--${Math.min(stats.length, 4)}`}>
          {stats.map((stat) => (
            <StatCard key={stat.label} label={stat.label} value={stat.value} />
          ))}
        </section>
      )}
    </div>
  )
}

export default RoleHomePage
