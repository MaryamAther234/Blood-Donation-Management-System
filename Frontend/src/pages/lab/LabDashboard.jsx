import { useEffect, useState } from 'react'
import RoleHomePage from '../shared/RoleHomePage'
import { fetchBloodTests, fetchBloodUnits } from '../../services/api'

function LabDashboard() {
  const [stats, setStats] = useState([
    { label: 'Blood Units', value: '—' },
    { label: 'Blood Tests', value: '—' },
  ])

  useEffect(() => {
    Promise.all([fetchBloodUnits(), fetchBloodTests()])
      .then(([units, tests]) => {
        setStats([
          { label: 'Blood Units', value: units.length },
          { label: 'Blood Tests', value: tests.length },
        ])
      })
      .catch(() => {
        setStats([
          { label: 'Blood Units', value: 'N/A' },
          { label: 'Blood Tests', value: 'N/A' },
        ])
      })
  }, [])

  return (
    <RoleHomePage
      heading="Lab technician overview"
      description="Review unit status and completed or pending blood tests."
      stats={stats}
    />
  )
}

export default LabDashboard
