function RecordToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filterLabel,
  filterValue,
  onFilterChange,
  filterOptions = [],
  onAdd,
  addLabel = 'Add record',
}) {
  return (
    <div className="record-toolbar">
      <div className="record-toolbar__filters">
        <input
          className="toolbar-input"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label="Search records"
        />

        {filterLabel && (
          <label className="toolbar-filter">
            <span>{filterLabel}</span>
            <div className="select-shell select-shell--compact">
              <select
                className="select-control"
                value={filterValue}
                onChange={(event) => onFilterChange(event.target.value)}
              >
                <option value="">All</option>
                {filterOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </label>
        )}
      </div>

      {onAdd && (
        <button type="button" className="btn-primary" onClick={onAdd}>
          {addLabel}
        </button>
      )}
    </div>
  )
}

export default RecordToolbar
