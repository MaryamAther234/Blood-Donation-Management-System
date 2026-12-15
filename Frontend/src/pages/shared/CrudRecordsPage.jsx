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
      await resource.createRecord(payload)
    } else {
      const id = selectedRow[resource.idKey]
      await resource.updateRecord(id, payload)
    }
    closeModal()
    reload()
  }

  const columns = [
    ...resource.columns,
    {
      key: '__actions',
      label: 'Actions',
      render: (row) => (
        <button
          type="button"
          className="btn-link"
          onClick={() => openEdit(row)}
        >
          Edit
        </button>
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
