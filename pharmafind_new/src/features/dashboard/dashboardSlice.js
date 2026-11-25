import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getMedicines } from '../../services/service'

// createAsyncThunk #4: все лекарства для Dashboard.
export const fetchAllMedicines = createAsyncThunk(
  'dashboard/fetchAll',
  async (_, { signal }) => {
    const result = await getMedicines({ pageSize: 1000 }, { signal })
    return result.items
  },
  {
    condition: (_, { getState }) => {
      const { status } = getState().dashboard
      return status !== 'loading' && status !== 'succeeded'
    },
  },
)

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: { items: [], status: 'idle', error: null, requestId: null },
  reducers: {
    // Сбрасывает данные, чтобы при следующем открытии Dashboard они загрузились заново.
    invalidateDashboard(state) {
      state.status = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllMedicines.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchAllMedicines.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchAllMedicines.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export const { invalidateDashboard } = dashboardSlice.actions
export default dashboardSlice.reducer