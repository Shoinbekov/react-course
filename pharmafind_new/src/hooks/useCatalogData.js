import { useCallback, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMedicines } from '../features/catalog/catalogSlice'
import { selectCatalogData, selectCatalogStatus } from '../features/catalog/catalogSelectors'
import { useDebouncedValue } from './useDebouncedValue'

const PAGE_SIZE = 12

// Тот же результат, что и у старого useMedicines, но данные берутся из Redux.
export function useCatalogData(query) {
  const dispatch = useDispatch()
  const search = useDebouncedValue(query.search, 400)
  const { category, form, availability, maxPrice, sort, page } = query

  const params = useMemo(
    () => ({ search, category, form, availability, maxPrice, sort, page, pageSize: PAGE_SIZE }),
    [search, category, form, availability, maxPrice, sort, page],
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
    pageSize: PAGE_SIZE,
  }
}