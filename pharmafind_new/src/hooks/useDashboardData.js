import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchAllMedicines } from '../features/dashboard/dashboardSlice'
import { selectDashboardStats, selectTopExpensive } from '../features/dashboard/dashboardSelectors'

export function useAllMedicinesData() {
  const dispatch = useDispatch()
  const status = useSelector((state) => state.dashboard.status)
  const error = useSelector((state) => state.dashboard.error)
  const items = useSelector((state) => state.dashboard.items)
  const stats = useSelector(selectDashboardStats)
  const topExpensive = useSelector(selectTopExpensive)

  useEffect(() => {
    dispatch(fetchAllMedicines())
  }, [dispatch])

  const retry = useCallback(() => dispatch(fetchAllMedicines()), [dispatch])

  return {
    status: status === 'failed' ? 'error' : status === 'succeeded' ? 'success' : 'loading',
    items,
    error: error ? new Error(error) : null,
    retry,
    stats,
    topExpensive,
  }
}