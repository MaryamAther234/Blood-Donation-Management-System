import { useMemo, useState } from 'react'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import RecordForm from '../../components/ui/RecordForm'
import RecordToolbar from '../../components/ui/RecordToolbar'
import { useApiList } from '../../hooks/useApiList'
import { useFilteredRows } from '../../hooks/useFilteredRows'

function CrudRecordsPage({ resource }) {
  const { data, loading, error, reload } = useApiList(resource.fetchList)
  const searchKeys = useMemo(
    () => resource.searchKeys || [],
    [resource.searchKeys],
  )

  const {
    search,
    setSearch,
    filterValue,
    setFilterValue,
    filteredRows,
  } = useFilteredRows(data, {
    searchKeys,
    filterKey: resource.filter?.key,
  })

  const [mode, setMode] = useState(null)
  const [selectedRow, setSelectedRow] = useState(null)
  const [actionError, setActionError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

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
      await resource.createRecord(payload)
    } else {
      const id = selectedRow[resource.idKey]
      await resource.updateRecord(id, payload)
    }
    closeModal()
    reload()
  }

  const handleDelete = async (row) => {
    const id = row[resource.idKey]
    const ok = window.confirm(
      `Delete record ${id}? This runs DELETE in the database and cannot be undone.`,
    )
    if (!ok) return

    setActionError('')
    setDeletingId(id)
    try {
      await resource.deleteRecord(id)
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

  return (
    <section className="page-section">
      <div className="page-section__header">
        <h2>{resource.title}</h2>
        <p className="page-section__meta">
          Showing {filteredRows.length} of {data.length} records
        </p>
      </div>

      <RecordToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={`Search ${resource.title.toLowerCase()}...`}
        filterLabel={resource.filter?.label}
        filterValue={filterValue}
        onFilterChange={setFilterValue}
        filterOptions={resource.filter?.options || []}
        onAdd={openCreate}
        addLabel={resource.addLabel || 'Add record'}
      />

      {loading && <p className="status-message">Loading records...</p>}
      {error && <p className="status-message error">{error}</p>}
      {actionError && <p className="status-message error">{actionError}</p>}

      {!loading && !error && filteredRows.length === 0 && (
        <p className="status-message">No records match your filters.</p>
      )}

      {!loading && !error && filteredRows.length > 0 && (
        <DataTable
          columns={columns}
          rows={filteredRows}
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
