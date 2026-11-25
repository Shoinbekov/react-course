import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getAlternatives } from '../../services/service'

export const makeKey = (id, activeIngredient) => `${id}|${activeIngredient}`

// createAsyncThunk #5: другие предложения с тем же действующим веществом.
export const fetchAlternatives = createAsyncThunk(
  'alternatives/fetch',
  async ({ id, activeIngredient }, { signal }) => getAlternatives(id, activeIngredient, { signal }),
  {
    condition: ({ id, activeIngredient }, { getState }) => {
      const { key, status } = getState().alternatives
      const sameKey = key === makeKey(id, activeIngredient)
      return !(sameKey && (status === 'loading' || status === 'succeeded'))
    },
  },
)

const alternativesSlice = createSlice({
  name: 'alternatives',
  initialState: { key: null, items: [], status: 'idle', error: null, requestId: null },
  reducers: {
    // Сбрасывает кэш, например после добавления нового лекарства.
    invalidateAlternatives(state) {
      state.status = 'idle'
      state.key = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAlternatives.pending, (state, action) => {
        const { id, activeIngredient } = action.meta.arg
        const key = makeKey(id, activeIngredient)
        if (state.key !== key) state.items = []
        state.key = key
        state.status = 'loading'
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchAlternatives.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchAlternatives.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export const { invalidateAlternatives } = alternativesSlice.actions
export default alternativesSlice.reducer