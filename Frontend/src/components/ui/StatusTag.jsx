import { toneOf } from '../../constants/statusTones'

function StatusTag({ status }) {
  return (
    <span className="status-tag" data-tone={toneOf(status)}>
      {status}
    </span>
  )
}

export default StatusTag
