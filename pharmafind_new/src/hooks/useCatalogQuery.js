import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

// Default values. A parameter equal to its default is removed from the URL.
export const INITIAL_QUERY = {
  search: '',
  category: '',
  form: '',
  manufacturer: '',
  availability: 'all',
  maxPrice: '',
  sort: 'name-asc',
  pageSize: 12,
  page: 1,
}

const FILTER_KEYS = ['search', 'category', 'form', 'manufacturer', 'availability', 'maxPrice', 'sort']

// The catalog state lives in the URL (?category=…&page=2), so a filtered
// page can be bookmarked, refreshed, and returned to with Back / Forward.
export function useCatalogQuery() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = useMemo(
    () => ({
      search: searchParams.get('search') ?? '',
      category: searchParams.get('category') ?? '',
      form: searchParams.get('form') ?? '',
      manufacturer: searchParams.get('manufacturer') ?? '',
      availability: searchParams.get('availability') || 'all',
      maxPrice: searchParams.get('maxPrice') ?? '',
      sort: searchParams.get('sort') || 'name-asc',
      pageSize: Number(searchParams.get('pageSize')) || 12,
      page: Math.max(1, Number(searchParams.get('page')) || 1),
    }),
    [searchParams],
  )

  // Any filter change starts again from page 1. Typing in search replaces the
  // history entry instead of adding one per keystroke.
  const onQueryChange = useCallback(
    (changes) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          Object.entries(changes).forEach(([key, value]) => {
            if (value === '' || value == null || String(value) === String(INITIAL_QUERY[key])) next.delete(key)
            else next.set(key, String(value))
          })
          if (!('page' in changes)) next.delete('page')
          return next
        },
        { replace: 'search' in changes },
      )
    },
    [setSearchParams],
  )

  const onPageChange = useCallback(
    (page) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (page === 1) next.delete('page')
        else next.set('page', String(page))
        return next
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [setSearchParams],
  )

  const onReset = useCallback(() => setSearchParams({}), [setSearchParams])

  const hasActiveFilters = FILTER_KEYS.some((key) => query[key] !== INITIAL_QUERY[key])

  return { query, onQueryChange, onPageChange, onReset, hasActiveFilters }
}
