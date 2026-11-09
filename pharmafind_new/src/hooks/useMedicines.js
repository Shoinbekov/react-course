import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getMedicines } from '../services/service'
import { useDebouncedValue } from './useDebouncedValue'

export const PAGE_SIZE = 12

// Cache key root. Every medicine query starts with 'medicines', so
// invalidateQueries({ queryKey: ['medicines'] }) clears all of them at once.
export const MEDICINES_KEY = 'medicines'

// Loads one page of medicines for the current search / filters / sort / page.
// Results are cached per query (key = all parameters). Returns
// { status: 'loading' | 'error' | 'success', data, error, retry, isTyping, pageSize }.
export function useMedicines(query) {
  const search = useDebouncedValue(query.search, 400)
  const { category, form, availability, maxPrice, sort, page } = query
  const params = { search, category, form, availability, maxPrice, sort, page, pageSize: PAGE_SIZE }

  const result = useQuery({
    queryKey: [MEDICINES_KEY, 'list', params],
    queryFn: ({ signal }) => getMedicines(params, { signal }),
    // While the next page loads, keep showing the previous one (no blank screen).
    placeholderData: keepPreviousData,
  })

  // Showing placeholder data means the real answer for this key is still on its way.
  let status = 'success'
  if (result.isPending || result.isPlaceholderData) status = 'loading'
  else if (result.isError) status = 'error'

  return {
    status,
    data: result.data,
    error: result.error,
    retry: () => result.refetch(),
    isTyping: search !== query.search,
    pageSize: PAGE_SIZE,
  }
}

// All medicines (for the dashboard). Cached under its own key.
export function useAllMedicines() {
  const result = useQuery({
    queryKey: [MEDICINES_KEY, 'all'],
    queryFn: ({ signal }) => getMedicines({ pageSize: 1000 }, { signal }).then((data) => data.items),
  })

  return {
    status: result.isPending ? 'loading' : result.isError ? 'error' : 'success',
    items: result.data ?? [],
    error: result.error,
    retry: () => result.refetch(),
  }
}
