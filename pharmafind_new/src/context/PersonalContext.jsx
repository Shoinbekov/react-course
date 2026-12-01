import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  createOrder,
  deleteOrder,
  getFavorites,
  getOrders,
  setFavorite,
  updateOrder,
} from '../services/service'
import { PersonalContext } from './personalContextObject'

const NO_FAVORITES = []
const NO_ORDERS = []

// Loads the signed-in user's favorites and orders together. Returns a snapshot tagged with the user ID.
function loadSnapshot(userId) {
  return Promise.all([getFavorites(userId), getOrders(userId)]).then(
    ([favorites, orders]) => ({ uid: userId, favorites, orders, status: 'ready', error: null }),
    (error) => ({ uid: userId, favorites: NO_FAVORITES, orders: NO_ORDERS, status: 'error', error }),
  )
}

// Shared state of the signed-in user: favorites and orders.
// The book page, profile and orders page all read the same copy.
export function PersonalProvider({ children }) {
  const { user } = useAuth()
  const uid = user?.uid ?? null

  const [snapshot, setSnapshot] = useState({ uid: null, favorites: NO_FAVORITES, orders: NO_ORDERS, status: 'ready', error: null })
  const [version, setVersion] = useState(0) // bumped to reload after every change

  // Reload when the user signs in or after a change.
  // `ignore` drops the answer of a request that is no longer the latest one.
  useEffect(() => {
    if (!uid) return undefined
    let ignore = false
    loadSnapshot(uid).then((next) => {
      if (!ignore) setSnapshot(next)
    })
    return () => {
      ignore = true
    }
  }, [uid, version])

  const refresh = useCallback(() => setVersion((v) => v + 1), [])

  // Derived values: signed out → idle; data of another user (or not loaded yet) → loading
  const signedIn = Boolean(uid)
  const belongsToUser = signedIn && snapshot.uid === uid
  const status = !signedIn ? 'idle' : belongsToUser ? snapshot.status : 'loading'
  const favorites = belongsToUser ? snapshot.favorites : NO_FAVORITES
  const orders = belongsToUser ? snapshot.orders : NO_ORDERS
  const error = belongsToUser ? snapshot.error : null

  const saveFavorite = useCallback(
    async (medicineId, on) => {
      await setFavorite(uid, medicineId, on)
      refresh()
    },
    [uid, refresh],
  )

  const placeOrder = useCallback(
    async (medicineId, quantity) => {
      await createOrder(uid, medicineId, quantity)
      refresh()
    },
    [uid, refresh],
  )

  const changeOrder = useCallback(
    async (orderId, quantity) => {
      await updateOrder(uid, orderId, { quantity })
      refresh()
    },
    [uid, refresh],
  )

  const removeOrder = useCallback(
    async (orderId) => {
      await deleteOrder(uid, orderId)
      refresh()
    },
    [uid, refresh],
  )

  const value = useMemo(
    () => ({
      favorites,
      orders,
      status,
      error,
      refresh,
      saveFavorite,
      placeOrder,
      changeOrder,
      removeOrder,
    }),
    [favorites, orders, status, error, refresh, saveFavorite, placeOrder, changeOrder, removeOrder],
  )

  return <PersonalContext.Provider value={value}>{children}</PersonalContext.Provider>
}
