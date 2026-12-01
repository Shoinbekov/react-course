import { useCallback, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMedicines } from '../features/catalog/catalogSlice'
import { selectCatalogData, selectCatalogStatus } from '../features/catalog/catalogSelectors'
import { useDebouncedValue } from './useDebouncedValue'

// Data-fetching hook for the catalogue list: loading, error and data states from Redux.
export function useCatalogData(query) {
  const dispatch = useDispatch()
  const search = useDebouncedValue(query.search, 400)
  const { category, form, manufacturer, availability, maxPrice, sort, page, pageSize } = query

  const params = useMemo(
    () => ({ search, category, form, manufacturer, availability, maxPrice, sort, page, pageSize }),
    [search, category, form, manufacturer, availability, maxPrice, sort, page, pageSize],
  )

  const reduxStatus = useSelector(selectCatalogStatus)
  const error = useSelector((state) => state.catalog.error)
  const data = useSelector(selectCatalogData)

  useEffect(() => {
    dispatch(fetchMedicines(params))
  }, [dispatch, params])

  const retry = useCallback(() => dispatch(fetchMedicines(params)), [dispatch, params])

  const status =
    reduxStatus === 'failed' ? 'error' : reduxStatus === 'succeeded' ? 'success' : 'loading'

  return {
    status,
    data,
    error: error ? new Error(error) : null,
    retry,
    isTyping: search !== query.search,
    pageSize,
  }
}
