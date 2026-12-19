import GroupChip from './GroupChip'
import StatusTag from './StatusTag'

// Columns that look the same in every table
const SPECIAL_CELLS = {
  Blood_Group: (value) => <GroupChip group={value} />,
  Status: (value) => <StatusTag status={value} />,
  Result: (value) => <StatusTag status={value} />,
}

function cellContent(column, row, max) {
  const value = row[column.key]
  const special = SPECIAL_CELLS[column.key]
  if (special && value) return special(value)

  const content = column.render ? column.render(row) : value
  if (column.bar && max > 0) {
    return (
      <span className="cell-bar">
        <span className="cell-bar__value">{content}</span>
        <span className="cell-bar__track" aria-hidden="true">
          <span style={{ width: `${(Number(value) / max) * 100}%` }} />
        </span>
      </span>
    )
  }
  return content ?? <span className="cell-none">—</span>
}

function DataTable({ columns, rows, rowKey }) {
  const maxima = {}
  columns.forEach((column) => {
    if (column.bar) {
      maxima[column.key] = Math.max(0, ...rows.map((row) => Number(row[column.key]) || 0))
    }
  })

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={column.key.endsWith('_ID') ? 'cell-id' : undefined}
                >
                  {cellContent(column, row, maxima[column.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
