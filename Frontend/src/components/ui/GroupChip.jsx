import { aboOf, displayGroup } from '../../constants/blood'

function GroupChip({ group }) {
  return (
    <span className="group-chip" data-abo={aboOf(group)}>
      {displayGroup(group)}
    </span>
  )
}

export default GroupChip
