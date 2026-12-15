import { useEffect, useState } from 'react'
import RoleHomePage from '../shared/RoleHomePage'
import {
  fetchDonations,
  fetchDonors,
  fetchTransfusions,
} from '../../services/api'

function NurseDashboard() {
  const [stats, setStats] = useState([
    { label: 'Donors', value: '—' },
    { label: 'Donations', value: '—' },
    { label: 'Transfusions', value: '—' },
  ])

  useEffect(() => {
    Promise.all([fetchDonors(), fetchDonations(), fetchTransfusions()])
      .then(([donors, donations, transfusions]) => {
        setStats([
          { label: 'Donors', value: donors.length },
          { label: 'Donations', value: donations.length },
          { label: 'Transfusions', value: transfusions.length },
        ])
      })
      .catch(() => {
        setStats([
          { label: 'Donors', value: 'N/A' },
          { label: 'Donations', value: 'N/A' },
          { label: 'Transfusions', value: 'N/A' },
        ])
      })
  }, [])

  return (
    <RoleHomePage
      heading="Nurse overview"
      description="Track donor intake, donation sessions, and transfusion activity."
      stats={stats}
    />
  )
}

export default NurseDashboard
