import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getMedicines } from '../../services/service'

// createAsyncThunk #1: загрузка списка лекарств.
export const fetchMedicines = createAsyncThunk(
  'catalog/fetchMedicines',
  async (params, { signal }) => getMedicines(params, { signal }),
  {
    // Не отправляем повторный запрос, если такой же уже загружен или грузится.
    condition: (params, { getState }) => {
      const { lastKey, status } = getState().catalog
      const key = JSON.stringify(params)
      return !(key === lastKey && (status === 'loading' || status === 'succeeded'))
    },
  },
)

const initialState = {
  items: [],
  total: 0,
  totalPages: 1,
  page: 1,
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
  lastKey: null,
  requestId: null,
}

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    // Сбрасывает кэш, чтобы следующий запрос точно ушел на сервер.
    invalidateCatalog(state) {
      state.status = 'idle'
      state.lastKey = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMedicines.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.requestId = action.meta.requestId
        state.lastKey = JSON.stringify(action.meta.arg)
      })
      .addCase(fetchMedicines.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return // устаревший ответ
        state.status = 'succeeded'
        state.items = action.payload.items
        state.total = action.payload.total
        state.totalPages = action.payload.totalPages
        state.page = action.payload.page
      })
      .addCase(fetchMedicines.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export const { invalidateCatalog } = catalogSlice.actions
export default catalogSlice.reducer