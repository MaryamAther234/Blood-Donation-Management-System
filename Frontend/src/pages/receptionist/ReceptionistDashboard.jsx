import GroupShelf from '../../components/dashboard/GroupShelf'
import StatusBreakdown from '../../components/dashboard/StatusBreakdown'
import { REQUEST_STATUSES } from '../../constants/options'
import { useApiList } from '../../hooks/useApiList'
import {
  fetchBloodRequests,
  fetchDonors,
  fetchRecipients,
} from '../../services/api'
import RoleHomePage from '../shared/RoleHomePage'

function ReceptionistDashboard() {
  const donors = useApiList(fetchDonors)
  const recipients = useApiList(fetchRecipients)
  const requests = useApiList(fetchBloodRequests)

  return (
    <RoleHomePage
      description="Register donors and recipients, and capture incoming blood requests."
      stats={[
        { label: 'Donors', list: donors, to: 'donors' },
        { label: 'Recipients', list: recipients, to: 'recipients' },
        { label: 'Requests', list: requests, to: 'requests' },
      ]}
    >
      <GroupShelf
        title="Who can we call?"
        note="Registered donors by blood group"
        list={donors}
        noun="donor"
        to="donors"
      />
      <StatusBreakdown
        title="Blood requests"
        list={requests}
        field="Status"
        order={REQUEST_STATUSES}
        emptyText="No requests yet."
      />
    </RoleHomePage>
  )
}

export default ReceptionistDashboard
