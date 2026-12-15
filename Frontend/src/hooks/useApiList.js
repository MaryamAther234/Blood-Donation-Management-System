import { useEffect, useState } from 'react'

export function useApiList(fetcher) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    fetcher()
      .then((result) => {
        if (!active) return
        setData(Array.isArray(result) ? result : [])
        setError('')
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setError('Could not load records from the API.')
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetcher])

  return { data, loading, error }
}
