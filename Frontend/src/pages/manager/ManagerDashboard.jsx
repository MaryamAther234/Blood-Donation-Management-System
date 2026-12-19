import GroupShelf from '../../components/dashboard/GroupShelf'
import StatusBreakdown from '../../components/dashboard/StatusBreakdown'
import UseFirstList from '../../components/dashboard/UseFirstList'
import { REQUEST_STATUSES } from '../../constants/options'
import { useApiList } from '../../hooks/useApiList'
import {
  fetchBloodRequests,
  fetchBloodUnits,
  fetchStaff,
  searchBloodInventorySql,
} from '../../services/api'
import RoleHomePage from '../shared/RoleHomePage'

function ManagerDashboard() {
  const staff = useApiList(fetchStaff)
  const units = useApiList(fetchBloodUnits)
  const requests = useApiList(fetchBloodRequests)
  const inventory = useApiList(searchBloodInventorySql)
  const available = {
    ...inventory,
    data: inventory.data.filter((row) => row.Status === 'Available'),
  }

  return (
    <RoleHomePage
      description="Monitor staff, inventory levels, hospital demand, and system-wide request volume."
      stats={[
        { label: 'Staff', list: staff, to: 'staff' },
        { label: 'Blood Units', list: units, to: 'inventory' },
        { label: 'Requests', list: requests, to: 'requests' },
      ]}
    >
      <GroupShelf
        title="On the shelf"
        note="Available units by blood group"
        list={available}
        noun="available unit"
        to="inventory"
        linkState={{ status: 'Available' }}
      />
      <div className="panel-pair">
        <UseFirstList list={inventory} />
        <StatusBreakdown
          title="Blood requests"
          list={requests}
          field="Status"
          order={REQUEST_STATUSES}
          emptyText="No requests yet."
        />
      </div>
    </RoleHomePage>
  )
}

export default ManagerDashboard
