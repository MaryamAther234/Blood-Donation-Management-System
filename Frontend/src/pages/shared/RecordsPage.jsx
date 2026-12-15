import DataTable from '../../components/ui/DataTable'

function RecordsPage({ title, columns, rows, loading, error, rowKey, emptyText }) {
  return (
    <section className="page-section">
      <h2>{title}</h2>

      {loading && <p className="status-message">Loading records...</p>}
      {error && <p className="status-message error">{error}</p>}
      {!loading && !error && rows.length === 0 && (
        <p className="status-message">{emptyText || 'No records found.'}</p>
      )}

      {!loading && !error && rows.length > 0 && (
        <DataTable columns={columns} rows={rows} rowKey={rowKey} />
      )}
    </section>
  )
}

export default RecordsPage
