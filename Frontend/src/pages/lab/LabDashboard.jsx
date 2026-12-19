import GroupShelf from '../../components/dashboard/GroupShelf'
import StatusBreakdown from '../../components/dashboard/StatusBreakdown'
import UseFirstList from '../../components/dashboard/UseFirstList'
import { TEST_RESULTS } from '../../constants/options'
import { useApiList } from '../../hooks/useApiList'
import {
  fetchBloodTests,
  fetchBloodUnits,
  searchBloodInventorySql,
} from '../../services/api'
import RoleHomePage from '../shared/RoleHomePage'

function LabDashboard() {
  const units = useApiList(fetchBloodUnits)
  const tests = useApiList(fetchBloodTests)
  const inventory = useApiList(searchBloodInventorySql)
  const available = {
    ...inventory,
    data: inventory.data.filter((row) => row.Status === 'Available'),
  }

  return (
    <RoleHomePage
      description="Review unit status and completed or pending blood tests."
      stats={[
        { label: 'Blood Units', list: units, to: 'units' },
        { label: 'Blood Tests', list: tests, to: 'tests' },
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
          title="Test results"
          list={tests}
          field="Result"
          order={TEST_RESULTS}
          emptyText="No tests recorded yet."
        />
      </div>
    </RoleHomePage>
  )
}

export default LabDashboard
