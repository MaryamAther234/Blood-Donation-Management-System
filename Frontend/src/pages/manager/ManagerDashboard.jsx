import { useEffect, useState } from 'react'
import RoleHomePage from '../shared/RoleHomePage'
import {
  fetchBloodRequests,
  fetchBloodUnits,
  fetchStaff,
} from '../../services/api'

function ManagerDashboard() {
  const [stats, setStats] = useState([
    { label: 'Staff', value: '—' },
    { label: 'Blood Units', value: '—' },
    { label: 'Requests', value: '—' },
  ])

  useEffect(() => {
    Promise.all([fetchStaff(), fetchBloodUnits(), fetchBloodRequests()])
      .then(([staff, units, requests]) => {
        setStats([
          { label: 'Staff', value: staff.length },
          { label: 'Blood Units', value: units.length },
          { label: 'Requests', value: requests.length },
        ])
      })
      .catch(() => {
        setStats([
          { label: 'Staff', value: 'N/A' },
          { label: 'Blood Units', value: 'N/A' },
          { label: 'Requests', value: 'N/A' },
        ])
      })
  }, [])

  return (
    <RoleHomePage
      heading="Manager overview"
      description="Monitor staff, inventory levels, hospital demand, and system-wide request volume."
      stats={stats}
    />
  )
}

export default ManagerDashboard
