import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import DataTable from '../../components/ui/DataTable'
import { EmptyState, LoadingState } from '../../components/ui/ListState'
import Modal from '../../components/ui/Modal'
import RecordForm from '../../components/ui/RecordForm'
import { BLOOD_GROUPS, UNIT_STATUSES } from '../../constants/options'
import { inventoryResource } from '../../constants/resources'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useFeedback } from '../../hooks/useFeedback'
import {
  createBloodUnit,
  deleteBloodUnit,
  fetchBloodUnit,
  searchBloodInventorySql,
  updateBloodUnit,
} from '../../services/api'

const dateCell = (value) => value?.slice?.(0, 10) ?? value

const columns = [
  { key: 'Unit_ID', label: 'Unit ID' },
  { key: 'Blood_Group', label: 'Blood Group' },
  { key: 'Volume_ml', label: 'Volume (ml)' },
  { key: 'Status', label: 'Status' },
  {
    key: 'Collection_Date',
    label: 'Collection Date',
    render: (row) => dateCell(row.Collection_Date),
  },
  {
    key: 'Expiry_Date',
    label: 'Expiry Date',
    render: (row) => dateCell(row.Expiry_Date),
  },
  { key: 'Blood_Bank_Name', label: 'Blood Bank' },
]

function InventorySqlRecordsPage() {
  const { confirm, toast } = useFeedback()
  // The dashboard bags link here with a blood group already chosen
  const preset = useLocation().state
  const [bloodGroup, setBloodGroup] = useState(preset?.bloodGroup || '')
  const [status, setStatus] = useState(preset?.status || '')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [mode, setMode] = useState(null)
  const [selectedRow, setSelectedRow] = useState(null)
  const [actionError, setActionError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let active = true

    const q = debouncedSearch.trim()
    const bankId = /^B\d+$/i.test(q) ? q : undefined

    searchBloodInventorySql({
      bloodGroup: bloodGroup || undefined,
      status: status || undefined,
      bankId,
    })
      .then((result) => {
        if (!active) return
        const list = Array.isArray(result) ? result : []
        const needle = q.toLowerCase()
        const filtered =
          !needle || bankId
            ? list
            : list.filter((row) =>
                [
                  row.Unit_ID,
                  row.Blood_Group,
                  row.Status,
                  row.Blood_Bank_Name,
                  row.Bank_ID,
                  row.Volume_ml,
                ]
                  .filter((value) => value != null)
                  .some((value) => String(value).toLowerCase().includes(needle)),
              )
        setRows(filtered)
        setError('')
        setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'SQL inventory search failed.')
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [bloodGroup, status, debouncedSearch, reloadToken])

  const reload = () => setReloadToken((value) => value + 1)

  const openCreate = () => {
    setSelectedRow(null)
    setMode('create')
  }

  const openEdit = async (row) => {
    try {
      const full = await fetchBloodUnit(row.Unit_ID)
      setSelectedRow(full)
      setMode('edit')
    } catch (err) {
      setError(err.message || 'Could not load unit for editing.')
    }
  }

  const closeModal = () => {
    setMode(null)
    setSelectedRow(null)
  }

  const handleSubmit = async (payload) => {
    if (mode === 'create') {
      await createBloodUnit(payload)
    } else {
      await updateBloodUnit(selectedRow.Unit_ID, payload)
    }
    toast(mode === 'create' ? 'Blood unit added' : 'Changes saved')
    closeModal()
    reload()
  }

  const handleDelete = async (row) => {
    const ok = await confirm({
      title: `Delete blood unit ${row.Unit_ID}?`,
      message: 'This runs DELETE in the database and cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return

    setActionError('')
    setDeletingId(row.Unit_ID)
    try {
      await deleteBloodUnit(row.Unit_ID)
      toast(`Blood unit ${row.Unit_ID} deleted`)
      reload()
    } catch (err) {
      setActionError(
        err.message ||
          'Delete failed. This unit may still be linked to tests or requests.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  const tableColumns = [
    ...columns,
    {
      key: '__actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button type="button" className="btn-link" onClick={() => openEdit(row)}>
            Edit
          </button>
          <button
            type="button"
            className="btn-link btn-link--danger"
            disabled={deletingId === row.Unit_ID}
            onClick={() => handleDelete(row)}
          >
            {deletingId === row.Unit_ID ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      ),
    },
  ]

  return (
    <section className="page-section">
      <div className="page-section__header">
        <div>
          <h2>Blood Inventory</h2>
          <p className="page-section__meta">
            SQL search via <code>sp_GetBloodInventory</code> · {rows.length}{' '}
            result{rows.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <div className="record-toolbar">
        <div className="record-toolbar__filters">
          <label className="toolbar-filter">
            <span>Blood Group</span>
            <div className="select-shell select-shell--compact">
              <select
                className="select-control"
                value={bloodGroup}
                onChange={(event) => setBloodGroup(event.target.value)}
              >
                <option value="">All</option>
                {BLOOD_GROUPS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="toolbar-filter">
            <span>Status</span>
            <div className="select-shell select-shell--compact">
              <select
                className="select-control"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="">All</option>
                {UNIT_STATUSES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <input
            className="toolbar-input"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search unit ID, bank, or status..."
            aria-label="Search inventory"
          />
        </div>

        <button type="button" className="btn-primary" onClick={openCreate}>
          Add unit
        </button>
      </div>

      {loading && (
        <LoadingState>Running SQL inventory search...</LoadingState>
      )}
      {error && <p className="status-message error">{error}</p>}
      {actionError && <p className="status-message error">{actionError}</p>}
      {!loading && !error && rows.length === 0 && (
        <EmptyState>No units matched this SQL search.</EmptyState>
      )}
      {!loading && !error && rows.length > 0 && (
        <DataTable columns={tableColumns} rows={rows} rowKey={(row) => row.Unit_ID} />
      )}

      {mode && (
        <Modal
          title={mode === 'create' ? 'Add unit' : 'Edit unit'}
          onClose={closeModal}
        >
          <RecordForm
            key={`${mode}-${selectedRow?.Unit_ID || 'new'}`}
            fields={inventoryResource.fields}
            mode={mode}
            initialValues={selectedRow}
            onSubmit={handleSubmit}
            onCancel={closeModal}
            submitLabel={mode === 'create' ? 'Create' : 'Save changes'}
          />
        </Modal>
      )}
    </section>
  )
}

export default InventorySqlRecordsPage
