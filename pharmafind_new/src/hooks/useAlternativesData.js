import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchAlternatives, makeKey } from '../features/alternatives/alternativesSlice'

// Тот же результат, что у старого useAlternatives (поля похожи на useQuery).
export function useAlternatives(id, activeIngredient) {
  const dispatch = useDispatch()
  const alt = useSelector((state) => state.alternatives)
  const matches = alt.key === makeKey(id, activeIngredient)
  const enabled = Boolean(activeIngredient)

  useEffect(() => {
    if (enabled) dispatch(fetchAlternatives({ id, activeIngredient }))
  }, [dispatch, id, activeIngredient, enabled])

  const refetch = useCallback(
    () => dispatch(fetchAlternatives({ id, activeIngredient })),
    [dispatch, id, activeIngredient],
  )

  const isPending = enabled && (!matches || alt.status === 'loading' || alt.status === 'idle')
  const isError = enabled && matches && alt.status === 'failed'

  return {
    data: matches ? alt.items : undefined,
    isPending,
    isLoading: isPending,
    isFetching: alt.status === 'loading',
    isError,
    error: isError ? new Error(alt.error) : null,
    refetch,
  }
}