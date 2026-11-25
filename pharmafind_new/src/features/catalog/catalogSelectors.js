import { createSelector } from '@reduxjs/toolkit'

// Простой селектор: читает одно поле.
export const selectCatalogStatus = (state) => state.catalog.status

// Memoized селектор: объект не пересоздается, пока не меняются его данные.
export const selectCatalogData = createSelector(
  [
    (state) => state.catalog.items,
    (state) => state.catalog.total,
    (state) => state.catalog.page,
    (state) => state.catalog.totalPages,
  ],
  (items, total, page, totalPages) => ({ items, total, page, totalPages }),
)