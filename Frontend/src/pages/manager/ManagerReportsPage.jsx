import { useMemo, useState } from 'react'
import DataTable from '../../components/ui/DataTable'
import { EmptyState, LoadingState } from '../../components/ui/ListState'
import {
  fetchMonthlyDonationReport,
  fetchTransfusionReport,
  fetchWeeklyDonationReport,
} from '../../services/api'

const REPORTS = {
  weekly: {
    label: 'Weekly donations',
    procedure: 'sp_WeeklyDonationReport',
    fetcher: fetchWeeklyDonationReport,
    columns: [
      { key: 'Year_Week', label: 'Year / Week' },
      { key: 'Total_Donations', label: 'Total Donations' },
      { key: 'Total_Quantity_ml', label: 'Total Quantity (ml)', bar: true },
    ],
    rowKey: (row) => String(row.Year_Week),
  },
  monthly: {
    label: 'Monthly donations',
    procedure: 'sp_MonthlyDonationReport',
    fetcher: fetchMonthlyDonationReport,
    columns: [
      { key: 'Donation_Month', label: 'Month' },
      { key: 'Total_Donations', label: 'Total Donations' },
      { key: 'Total_Quantity_ml', label: 'Total Quantity (ml)', bar: true },
    ],
    rowKey: (row) => row.Donation_Month,
  },
  transfusions: {
    label: 'Transfusions',
    procedure: 'sp_TransfusionReport',
    fetcher: fetchTransfusionReport,
    columns: [
      { key: 'Transfusion_ID', label: 'Transfusion ID' },
      {
        key: 'Transfusion_Date',
        label: 'Date',
        render: (row) => row.Transfusion_Date?.slice?.(0, 10) ?? row.Transfusion_Date,
      },
      { key: 'Request_ID', label: 'Request ID' },
      { key: 'Recipient_Name', label: 'Recipient' },
      { key: 'Hospital_Name', label: 'Hospital' },
      { key: 'Total_Units', label: 'Units' },
      { key: 'Total_Transfused_ml', label: 'Volume (ml)' },
    ],
    rowKey: (row) => row.Transfusion_ID,
  },
}

function defaultDates() {
  const end = new Date()
  const start = new Date()
  start.setMonth(start.getMonth() - 2)
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  }
}

function ManagerReportsPage() {
  const defaults = useMemo(() => defaultDates(), [])
  const [reportType, setReportType] = useState('weekly')
  const [startDate, setStartDate] = useState(defaults.startDate)
  const [endDate, setEndDate] = useState(defaults.endDate)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasRun, setHasRun] = useState(false)

  const active = REPORTS[reportType]

  const runReport = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setHasRun(true)

    try {
      const result = await active.fetcher({ startDate, endDate })
      setRows(Array.isArray(result) ? result : [])
    } catch (err) {
      setRows([])
      setError(err.message || 'Could not run SQL report.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-section reports-page">
      <div className="page-section__header">
        <div>
          <h2>Manager Reports</h2>
          <p className="page-section__meta">
            Runs MySQL stored procedures with your selected date range.
          </p>
        </div>
      </div>

      <div className="report-tabs" role="tablist" aria-label="Report type">
        {Object.entries(REPORTS).map(([key, report]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={reportType === key}
            className={`report-tab${reportType === key ? ' report-tab--active' : ''}`}
            onClick={() => {
              setReportType(key)
              setRows([])
              setHasRun(false)
              setError('')
            }}
          >
            {report.label}
          </button>
        ))}
      </div>

      <form className="report-controls" onSubmit={runReport}>
        <label className="field">
          <span>Start date</span>
          <input
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            required
          />
        </label>
        <label className="field">
          <span>End date</span>
          <input
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            required
          />
        </label>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Running...' : 'Run SQL report'}
        </button>
      </form>

      <p className="report-procedure">
        Active procedure: <code>{active.procedure}</code>
      </p>

      {loading && <LoadingState>Calling stored procedure...</LoadingState>}
      {error && <p className="status-message error">{error}</p>}
      {hasRun && !loading && !error && rows.length === 0 && (
        <EmptyState>No rows returned for this date range.</EmptyState>
      )}
      {!loading && !error && rows.length > 0 && (
        <DataTable columns={active.columns} rows={rows} rowKey={active.rowKey} />
      )}
      {!hasRun && !loading && (
        <p className="status-message">
          Choose a report type and date range, then run the SQL procedure.
        </p>
      )}
    </section>
  )
}

export default ManagerReportsPage
