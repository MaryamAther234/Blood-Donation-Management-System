import { useCallback, useState } from 'react'
import DataTable from '../../components/ui/DataTable'
import { EmptyState, LoadingState } from '../../components/ui/ListState'
import Modal from '../../components/ui/Modal'
import RecordForm from '../../components/ui/RecordForm'
import RecordToolbar from '../../components/ui/RecordToolbar'
import { useApiList } from '../../hooks/useApiList'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useFeedback } from '../../hooks/useFeedback'

function CrudRecordsPage({ resource }) {
  const { confirm, toast } = useFeedback()
  const [search, setSearch] = useState('')
  const [filterValue, setFilterValue] = useState('')
  const debouncedSearch = useDebouncedValue(search)

  const fetchList = useCallback(() => {
    const params = {}
    const q = debouncedSearch.trim()
    if (q) params.q = q
    if (resource.filter?.key && filterValue) {
      params[resource.filter.key] = filterValue
    }
    return resource.fetchList(params)
  }, [resource, debouncedSearch, filterValue])

  const { data, loading, error, reload } = useApiList(fetchList)

  const [mode, setMode] = useState(null)
  const [selectedRow, setSelectedRow] = useState(null)
  const [actionError, setActionError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [credentialNotice, setCredentialNotice] = useState(null)

  const openCreate = () => {
    setActionError('')
    setSelectedRow(null)
    setMode('create')
  }

  const openEdit = (row) => {
    setActionError('')
    setSelectedRow(row)
    setMode('edit')
  }

  const closeModal = () => {
    setMode(null)
    setSelectedRow(null)
  }

  const handleSubmit = async (payload) => {
    if (mode === 'create') {
      const result = await resource.createRecord(payload)
      if (result?.credentials) {
        setCredentialNotice(result.credentials)
      }
    } else {
      const id = selectedRow[resource.idKey]
      await resource.updateRecord(id, payload)
    }
    toast(mode === 'create' ? 'Record added' : 'Changes saved')
    closeModal()
    reload()
  }

  const handleDelete = async (row) => {
    const id = row[resource.idKey]
    const ok = await confirm({
      title: `Delete record ${id}?`,
      message: 'This runs DELETE in the database and cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return

    setActionError('')
    setDeletingId(id)
    try {
      await resource.deleteRecord(id)
      toast(`Record ${id} deleted`)
      reload()
    } catch (err) {
      setActionError(
        err.message ||
          'Delete failed. The record may still be used by other tables.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  const columns = [
    ...resource.columns,
    {
      key: '__actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="btn-link"
            onClick={() => openEdit(row)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn-link btn-link--danger"
            disabled={deletingId === row[resource.idKey]}
            onClick={() => handleDelete(row)}
          >
            {deletingId === row[resource.idKey] ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      ),
    },
  ]

  const usingSqlSearch = Boolean(debouncedSearch.trim() || filterValue)

  return (
    <section className="page-section">
      <div className="page-section__header">
        <div>
          <h2>{resource.title}</h2>
          <p className="page-section__meta">
            {usingSqlSearch
              ? `SQL search · ${data.length} result${data.length === 1 ? '' : 's'}`
              : `${data.length} record${data.length === 1 ? '' : 's'} · search runs in MySQL`}
          </p>
        </div>
      </div>

      {credentialNotice && (
        <div className="credential-notice" role="status">
          <div>
            <strong>Login created — share these with the staff member</strong>
            <p>
              Username: <code>{credentialNotice.Username}</code>
              <br />
              Password: <code>{credentialNotice.Password}</code>
              <br />
              Role: <code>{credentialNotice.Role}</code>
            </p>
            <p className="credential-notice__hint">
              Password is stored hashed in the database. Copy it now if you need
              to forward it — it will not be shown again.
            </p>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setCredentialNotice(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      <RecordToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={`SQL search ${resource.title.toLowerCase()}...`}
        filterLabel={resource.filter?.label}
        filterValue={filterValue}
        onFilterChange={setFilterValue}
        filterOptions={resource.filter?.options || []}
        onAdd={openCreate}
        addLabel={resource.addLabel || 'Add record'}
      />

      {loading && <LoadingState>Running SQL search...</LoadingState>}
      {error && <p className="status-message error">{error}</p>}
      {actionError && <p className="status-message error">{actionError}</p>}

      {!loading && !error && data.length === 0 && (
        <EmptyState>No records matched this SQL search.</EmptyState>
      )}

      {!loading && !error && data.length > 0 && (
        <DataTable
          columns={columns}
          rows={data}
          rowKey={(row) => row[resource.idKey]}
        />
      )}

      {mode && (
        <Modal
          title={mode === 'create' ? resource.addLabel || 'Add record' : 'Edit record'}
          onClose={closeModal}
        >
          <RecordForm
            key={`${mode}-${selectedRow?.[resource.idKey] || 'new'}`}
            fields={resource.fields}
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

export default CrudRecordsPage
