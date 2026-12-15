import { useMemo, useState } from 'react'

export function useFilteredRows(rows, { searchKeys = [], filterKey } = {}) {
  const [search, setSearch] = useState('')
  const [filterValue, setFilterValue] = useState('')

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase()

    return rows.filter((row) => {
      if (filterKey && filterValue && String(row[filterKey] ?? '') !== filterValue) {
        return false
      }

      if (!query) return true

      return searchKeys.some((key) =>
        String(row[key] ?? '')
          .toLowerCase()
          .includes(query),
      )
    })
  }, [rows, search, filterValue, searchKeys, filterKey])

  return {
    search,
    setSearch,
    filterValue,
    setFilterValue,
    filteredRows,
  }
}
