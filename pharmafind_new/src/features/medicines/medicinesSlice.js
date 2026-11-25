import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { createMedicine as createMedicineApi, getMedicineById } from '../../services/service'
import { fetchMedicines, invalidateCatalog } from '../catalog/catalogSlice'
import { invalidateDashboard } from '../dashboard/dashboardSlice'
import { invalidateAlternatives } from '../alternatives/alternativesSlice'

// createAsyncThunk #2: одна карточка лекарства.
export const fetchMedicineById = createAsyncThunk(
  'medicines/fetchById',
  async (id, { signal }) => getMedicineById(id, { signal }),
  {
    condition: (id, { getState }) => {
      const { detail } = getState().medicines
      const sameId = detail.id === Number(id)
      return !(sameId && (detail.status === 'loading' || detail.status === 'succeeded'))
    },
  },
)

// createAsyncThunk #3: добавление лекарства (мутация). После успеха обновляем каталог.
export const createMedicine = createAsyncThunk(
  'medicines/create',
  async (data, { dispatch, getState }) => {
    const medicine = await createMedicineApi(data)
    const { lastKey } = getState().catalog
    dispatch(invalidateCatalog())
    dispatch(invalidateDashboard())
    dispatch(invalidateAlternatives())
    if (lastKey) dispatch(fetchMedicines(JSON.parse(lastKey)))
    return medicine
  },
)

const initialState = {
  detail: { id: null, item: null, status: 'idle', error: null },
  detailRequestId: null,
  createStatus: 'idle', // idle | loading | succeeded | failed
  createError: null,
}

const medicinesSlice = createSlice({
  name: 'medicines',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMedicineById.pending, (state, action) => {
        const id = Number(action.meta.arg)
        if (state.detail.id !== id) {
          state.detail = { id, item: null, status: 'loading', error: null }
        } else {
          state.detail.status = 'loading'
          state.detail.error = null
        }
        state.detailRequestId = action.meta.requestId
      })
      .addCase(fetchMedicineById.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.detailRequestId) return
        state.detail.status = 'succeeded'
        state.detail.item = action.payload
      })
      .addCase(fetchMedicineById.rejected, (state, action) => {
        if (action.meta.requestId !== state.detailRequestId) return
        state.detail.status = 'failed'
        state.detail.errorName = action.error.name
        state.detail.error = action.error.message
      })
      .addCase(createMedicine.pending, (state) => {
        state.createStatus = 'loading'
        state.createError = null
      })
      .addCase(createMedicine.fulfilled, (state) => {
        state.createStatus = 'succeeded'
      })
      .addCase(createMedicine.rejected, (state, action) => {
        state.createStatus = 'failed'
        state.createError = action.error.message
      })
  },
})

export default medicinesSlice.reducer