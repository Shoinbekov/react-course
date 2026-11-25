import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createMedicine, fetchMedicineById } from '../features/medicines/medicinesSlice'

// Одна карточка из Redux.
export function useMedicine(id) {
  const dispatch = useDispatch()
  const detail = useSelector((state) => state.medicines.detail)
  const matches = detail.id === Number(id)

  useEffect(() => {
    dispatch(fetchMedicineById(id))
  }, [dispatch, id])

  return {
    data: matches ? detail.item ?? undefined : undefined,
    isPending: !matches || detail.status === 'loading',
    isError: matches && detail.status === 'failed',
        error: matches && detail.error ? Object.assign(new Error(detail.error), { name: detail.errorName }) : null,
    refetch: useCallback(() => dispatch(fetchMedicineById(id)), [dispatch, id]),
  }
}

// Добавление лекарства через Redux. mutateAsync бросает ошибку, как старый useMutation.
export function useCreateMedicine() {
  const dispatch = useDispatch()
  const isPending = useSelector((state) => state.medicines.createStatus === 'loading')

  const mutateAsync = useCallback(
    (data) => dispatch(createMedicine(data)).unwrap(),
    [dispatch],
  )

  return { mutateAsync, isPending }
}