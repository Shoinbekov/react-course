import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createMedicine, getAlternatives, getMedicineById } from '../services/service'
import { MEDICINES_KEY } from './useMedicines'

// One medicine by id. Cached under ['medicines', 'detail', id].
export function useMedicine(id) {
  return useQuery({
    queryKey: [MEDICINES_KEY, 'detail', id],
    queryFn: ({ signal }) => getMedicineById(id, { signal }),
  })
}

// Other manufacturers of the same active ingredient.
export function useAlternatives(id, activeIngredient) {
  return useQuery({
    queryKey: [MEDICINES_KEY, 'alternatives', id, activeIngredient],
    queryFn: ({ signal }) => getAlternatives(id, activeIngredient, { signal }),
    enabled: Boolean(activeIngredient),
  })
}

// Adding a medicine changes every list, so all medicine caches are cleared afterwards.
export function useCreateMedicine() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createMedicine,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [MEDICINES_KEY] }),
  })
}
