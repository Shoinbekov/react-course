import { configureStore } from '@reduxjs/toolkit'
import catalogReducer from '../features/catalog/catalogSlice'
import medicinesReducer from '../features/medicines/medicinesSlice'
import dashboardReducer from '../features/dashboard/dashboardSlice'
import alternativesReducer from '../features/alternatives/alternativesSlice'

export const store = configureStore({
  reducer: {
    catalog: catalogReducer,
    medicines: medicinesReducer,
    dashboard: dashboardReducer,
    alternatives: alternativesReducer,
  },
})