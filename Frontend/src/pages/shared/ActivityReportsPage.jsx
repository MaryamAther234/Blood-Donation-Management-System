import { useEffect, useState } from 'react'
import DataTable from '../../components/ui/DataTable'
import { EmptyState, LoadingState } from '../../components/ui/ListState'
import { BLOOD_GROUPS } from '../../constants/options'
import { ROLES } from '../../constants/roles'
import { useAuth } from '../../hooks/useAuth'
import { fetchSubqueryInsight } from '../../services/api'

const INSIGHTS = {
  'donors-with-history': {
    label: 'Donors with donation history',
    concept: 'IN subquery',
    keys: ['Donor_ID', 'Name', 'Blood_Group'],
  },
  'donors-without-history': {
    label: 'Donors without donation history',
    concept: 'NOT EXISTS subquery',
    keys: ['Donor_ID', 'Name', 'Blood_Group'],
  },
  'available-blood': {
    label: 'Available units by blood group',
    concept: 'IN subquery and JOIN',
    keys: ['Unit_ID', 'Donation_ID', 'Bank_ID', 'Volume_ml', 'Status'],
    needsGroup: true,
  },
  'banks-with-available-units': {
    label: 'Banks with available units',
    concept: 'EXISTS subquery',
    keys: ['Bank_ID', 'Name', 'Address', 'Phone'],
  },
  'above-average-requests': {
    label: 'Requests above average quantity',
    concept: 'AVG subquery',
    keys: ['Request_ID', 'Status', 'Quantity', 'Blood_Group'],
  },
  'tested-blood-units': {
    label: 'Units with passed tests',
    concept: 'EXISTS subquery',
    keys: ['Unit_ID', 'Donation_ID', 'Bank_ID', 'Status'],
  },
  'top-donors': {
    label: 'Donors above average donation total',
    concept: 'Nested subquery, SUM and AVG',
    keys: ['Donor_ID', 'Name', 'Total_Donated'],
  },
  'transfusions-with-recipients': {
    label: 'Transfusions with recipients',
    concept: 'Nested IN subquery and JOIN',
    keys: ['Transfusion_ID', 'Transfusion_Date', 'Request_ID', 'Recipient_Name', 'Blood_Group'],
  },
}

const ROLE_INSIGHTS = {
  [ROLES.MANAGER]: ['above-average-requests', 'top-donors', 'banks-with-available-units'],
  [ROLES.NURSE]: ['donors-with-history', 'donors-without-history', 'transfusions-with-recipients'],
  [ROLES.LAB]: ['tested-blood-units', 'available-blood'],
}

const REPORT_TITLES = {
  [ROLES.MANAGER]: 'Operations Reports',
  [ROLES.NURSE]: 'Patient Care Reports',
  [ROLES.LAB]: 'Blood Safety Reports',
}

function ActivityReportsPage() {
  const { user } = useAuth()
  const choices = ROLE_INSIGHTS[user.role] || []
  const [selected, setSelected] = useState(choices[0])
  const [bloodGroup, setBloodGroup] = useState(BLOOD_GROUPS[0])
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [run, setRun] = useState(() => ({
    name: choices[0],
    group: INSIGHTS[choices[0]]?.needsGroup ? BLOOD_GROUPS[0] : null,
  }))
  const insight = INSIGHTS[selected]

  useEffect(() => {
    if (!run) return
    let active = true
    setLoading(true)
    setError('')
    setRows([])
    fetchSubqueryInsight(run.name, run.group ? { bloodGroup: run.group } : {})
      .then((result) => {
        if (active) setRows(Array.isArray(result) ? result : [])
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load SQL results.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [run])

  const changeInsight = (value) => {
    setSelected(value)
    setRun({
      name: value,
      group: INSIGHTS[value]?.needsGroup ? bloodGroup : null,
    })
    setRows([])
    setError('')
    setLoading(false)
  }

  if (!insight) return null
  const columns = insight.keys.map((key) => ({
    key,
    label: key.replaceAll('_', ' '),
    render: (row) => key.endsWith('_Date') ? String(row[key] ?? '').slice(0, 10) : row[key] ?? '—',
  }))

  return (
    <section className="page-section reports-page">
      <div className="page-section__header">
        <div>
          <h2>{REPORT_TITLES[user.role]}</h2>
          <p className="page-section__meta">Review records relevant to your role.</p>
        </div>
      </div>
      <div className="report-tabs" role="tablist" aria-label="Report type">
        {choices.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={selected === name}
            className={`report-tab${selected === name ? ' report-tab--active' : ''}`}
            onClick={() => changeInsight(name)}
          >
            {INSIGHTS[name].label}
          </button>
        ))}
      </div>
      <div className="report-controls">
        {insight.needsGroup && (
          <label className="field">
            <span>Blood group</span>
            <select value={bloodGroup} onChange={(event) => {
              const group = event.target.value
              setBloodGroup(group)
              setRun({ name: selected, group })
            }}>
              {BLOOD_GROUPS.map((group) => <option key={group} value={group}>{group}</option>)}
            </select>
          </label>
        )}
        <button type="button" className="btn-primary" disabled={loading} onClick={() => setRun({
          name: selected,
          group: insight.needsGroup ? bloodGroup : null,
        })}>Refresh report</button>
      </div>
      {loading && <LoadingState>Loading report...</LoadingState>}
      {error && <p role="alert" className="status-message error">{error}</p>}
      {run && !loading && !error && (rows.length
        ? <DataTable columns={columns} rows={rows} rowKey={(row) => JSON.stringify(row)} />
        : <EmptyState>{insight.needsGroup
          ? `No available units for ${run.group}. Select another blood group.`
          : 'No matching records.'}</EmptyState>)}
    </section>
  )
}

export default ActivityReportsPage
