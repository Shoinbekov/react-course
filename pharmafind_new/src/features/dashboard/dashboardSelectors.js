import { createSelector } from '@reduxjs/toolkit'

const selectItems = (state) => state.dashboard.items

// Memoized: статистика пересчитывается только при изменении списка.
export const selectDashboardStats = createSelector([selectItems], (items) => {
  const inStock = items.filter((m) => m.inStock > 0).length
  const rx = items.filter((m) => m.prescription).length
  const avgPrice = items.length
    ? Math.round(items.reduce((sum, m) => sum + m.price, 0) / items.length)
    : 0
  return {
    total: items.length,
    inStock,
    outOfStock: items.length - inStock,
    rx,
    avgPrice,
  }
})

// Memoized: пять самых дорогих лекарств.
export const selectTopExpensive = createSelector([selectItems], (items) =>
  [...items].sort((a, b) => b.price - a.price).slice(0, 5),
)