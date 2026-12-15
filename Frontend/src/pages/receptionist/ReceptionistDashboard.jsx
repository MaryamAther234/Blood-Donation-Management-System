import { useEffect, useState } from 'react'
import RoleHomePage from '../shared/RoleHomePage'
import {
  fetchBloodRequests,
  fetchDonors,
  fetchRecipients,
} from '../../services/api'

function ReceptionistDashboard() {
  const [stats, setStats] = useState([
    { label: 'Donors', value: '—' },
    { label: 'Recipients', value: '—' },
    { label: 'Requests', value: '—' },
  ])

  useEffect(() => {
    Promise.all([fetchDonors(), fetchRecipients(), fetchBloodRequests()])
      .then(([donors, recipients, requests]) => {
        setStats([
          { label: 'Donors', value: donors.length },
          { label: 'Recipients', value: recipients.length },
          { label: 'Requests', value: requests.length },
        ])
      })
      .catch(() => {
        setStats([
          { label: 'Donors', value: 'N/A' },
          { label: 'Recipients', value: 'N/A' },
          { label: 'Requests', value: 'N/A' },
        ])
      })
  }, [])

  return (
    <RoleHomePage
      heading="Reception overview"
      description="Register donors and recipients, and capture incoming blood requests."
      stats={stats}
    />
  )
}

export default ReceptionistDashboard
