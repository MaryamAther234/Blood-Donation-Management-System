import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import DataTable from '../../components/ui/DataTable'
import { EmptyState, LoadingState } from '../../components/ui/ListState'
import Modal from '../../components/ui/Modal'
import RecordForm from '../../components/ui/RecordForm'
import RecordToolbar from '../../components/ui/RecordToolbar'
import { BLOOD_GROUPS } from '../../constants/options'
import { donorsResource } from '../../constants/resources'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useFeedback } from '../../hooks/useFeedback'
import {
  createDonor,
  deleteDonor,
  searchDonorsSql,
  updateDonor,
} from '../../services/api'

const dateCell = (value) => value?.slice?.(0, 10) ?? value

const columns = [
  { key: 'Donor_ID', label: 'Donor ID' },
  { key: 'Name', label: 'Name' },
  { key: 'DOB', label: 'Date of Birth', render: (row) => dateCell(row.DOB) },
  { key: 'Gender', label: 'Gender' },
  { key: 'Blood_Group', label: 'Blood Group' },
]

function DonorSqlRecordsPage() {
  const { confirm, toast } = useFeedback()
  // The dashboard bags link here with a blood group already chosen
  const preset = useLocation().state
  const [name, setName] = useState('')
  const [bloodGroup, setBloodGroup] = useState(preset?.bloodGroup || '')
  const debouncedName = useDebouncedValue(name)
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

    const term = debouncedName.trim()
    const looksLikeId = /^D/i.test(term)

    searchDonorsSql({
      name: term && !looksLikeId ? term : undefined,
      bloodGroup: bloodGroup || undefined,
    })
      .then((result) => {
        if (!active) return
        let list = Array.isArray(result) ? result : []
        if (term) {
          const needle = term.toLowerCase()
          list = list.filter(
            (row) =>
              String(row.Donor_ID || '')
                .toLowerCase()
                .includes(needle) ||
              String(row.Name || '')
                .toLowerCase()
                .includes(needle),
          )
        }
        setRows(list)
        setError('')
        setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'SQL donor search failed.')
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [debouncedName, bloodGroup, reloadToken])

  const reload = () => setReloadToken((value) => value + 1)

  const openCreate = () => {
    setSelectedRow(null)
    setMode('create')
  }

  const openEdit = (row) => {
    setSelectedRow(row)
    setMode('edit')
  }

  const closeModal = () => {
    setMode(null)
    setSelectedRow(null)
  }

  const handleSubmit = async (payload) => {
    if (mode === 'create') {
      await createDonor(payload)
    } else {
      await updateDonor(selectedRow.Donor_ID, payload)
    }
    toast(mode === 'create' ? 'Donor added' : 'Changes saved')
    closeModal()
    reload()
  }

  const handleDelete = async (row) => {
    const ok = await confirm({
      title: `Delete donor ${row.Donor_ID}?`,
      message: 'This runs DELETE in the database and cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return

    setActionError('')
    setDeletingId(row.Donor_ID)
    try {
      await deleteDonor(row.Donor_ID)
      toast(`Donor ${row.Donor_ID} deleted`)
      reload()
    } catch (err) {
      setActionError(
        err.message ||
          'Delete failed. This donor may still be linked to donations.',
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
            disabled={deletingId === row.Donor_ID}
            onClick={() => handleDelete(row)}
          >
            {deletingId === row.Donor_ID ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      ),
    },
  ]

  return (
    <section className="page-section">
      <div className="page-section__header">
        <div>
          <h2>Donor Records</h2>
          <p className="page-section__meta">
            SQL search via <code>sp_SearchDonors</code> · {rows.length} result
            {rows.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <RecordToolbar
        search={name}
        onSearchChange={setName}
        searchPlaceholder="Search donor name or ID..."
        filterLabel="Blood Group"
        filterValue={bloodGroup}
        onFilterChange={setBloodGroup}
        filterOptions={BLOOD_GROUPS}
        onAdd={openCreate}
        addLabel="Add donor"
      />

      {loading && <LoadingState>Running SQL donor search...</LoadingState>}
      {error && <p className="status-message error">{error}</p>}
      {actionError && <p className="status-message error">{actionError}</p>}
      {!loading && !error && rows.length === 0 && (
        <EmptyState>No donors matched this SQL search.</EmptyState>
      )}
      {!loading && !error && rows.length > 0 && (
        <DataTable columns={tableColumns} rows={rows} rowKey={(row) => row.Donor_ID} />
      )}

      {mode && (
        <Modal
          title={mode === 'create' ? 'Add donor' : 'Edit donor'}
          onClose={closeModal}
        >
          <RecordForm
            key={`${mode}-${selectedRow?.Donor_ID || 'new'}`}
            fields={donorsResource.fields}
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

export default DonorSqlRecordsPage
