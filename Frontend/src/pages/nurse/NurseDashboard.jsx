import GroupShelf from '../../components/dashboard/GroupShelf'
import StatusBreakdown from '../../components/dashboard/StatusBreakdown'
import { REQUEST_STATUSES } from '../../constants/options'
import { useApiList } from '../../hooks/useApiList'
import {
  fetchBloodRequests,
  fetchDonations,
  fetchDonors,
  fetchTransfusions,
} from '../../services/api'
import RoleHomePage from '../shared/RoleHomePage'

function NurseDashboard() {
  const donors = useApiList(fetchDonors)
  const donations = useApiList(fetchDonations)
  const transfusions = useApiList(fetchTransfusions)
  const requests = useApiList(fetchBloodRequests)

  return (
    <RoleHomePage
      description="Track donor intake, donation sessions, and transfusion activity."
      stats={[
        { label: 'Donors', list: donors, to: 'donors' },
        { label: 'Donations', list: donations, to: 'donations' },
        { label: 'Transfusions', list: transfusions, to: 'transfusions' },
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

export default NurseDashboard
