// Simulated REST API for PharmaFind.
// Every function returns a Promise. Data sources:
//  - src/data/medicines.json (seed catalogue, also served as public/api/medicines.json)
//  - localStorage: medicines added by users, stock changes, orders and favorites
// Components never touch localStorage directly; they call the functions below.
import seedData from '../data/medicines.json'

const DATA_URL = `${import.meta.env.BASE_URL}api/medicines.json`
const ADDED_KEY = 'pharmafind.added.v1'
const STOCK_KEY = 'pharmafind.stock.v1' // { [medicineId]: packagesSold }
const ORDERS_KEY = 'pharmafind.orders.v1' // Order[]
const FAVORITES_KEY = 'pharmafind.favorites.v1' // { [userId]: medicineId[] }
const MAX_PAGE_SIZE = 1000 // the Dashboard asks for the whole catalogue at once
const MAX_QUANTITY = 99

export const CATEGORIES = [...new Set(seedData.map((m) => m.category))].sort()
export const FORMS = [...new Set(seedData.map((m) => m.form))].sort()
export const MANUFACTURERS = [...new Set(seedData.map((m) => m.manufacturer))].sort()
export const PAGE_SIZE_OPTIONS = [6, 12, 24]

export const SORT_OPTIONS = [
  { value: 'name-asc', label: 'Name: A → Z' },
  { value: 'name-desc', label: 'Name: Z → A' },
  { value: 'price-asc', label: 'Price: low → high' },
  { value: 'price-desc', label: 'Price: high → low' },
  { value: 'rating-desc', label: 'Rating: best first' },
  { value: 'newest', label: 'Newest first' },
]

// ---------- storage helpers ----------

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable (private mode). The app still works for this session.
  }
}

const newId = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

// Errors carry a name so the UI can tell them apart (NotFoundError, ValidationError, ...)
function apiError(name, message) {
  return Object.assign(new Error(message), { name })
}

// ---------- catalogue ----------

// Loads the catalogue from the network (or the service worker cache when offline),
// adds the medicines created by users, and applies stock changes made by orders.
async function loadCatalog(signal) {
  let response
  try {
    response = await fetch(DATA_URL, { signal })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Network error: the server did not respond. Please try again.')
  }
  if (!response.ok) throw new Error('Could not load the catalog. Please try again.')

  const catalog = await response.json()
  const stock = readJSON(STOCK_KEY, {})
  return [...catalog, ...readJSON(ADDED_KEY, [])].map((m) =>
    stock[m.id] ? { ...m, inStock: Math.max(0, m.inStock - stock[m.id]) } : m,
  )
}

async function findMedicine(id) {
  const medicine = (await loadCatalog()).find((m) => m.id === Number(id))
  if (!medicine) throw apiError('NotFoundError', `Medicine #${id} was not found.`)
  return medicine
}

function compare(sort) {
  switch (sort) {
    case 'name-desc':
      return (a, b) => b.name.localeCompare(a.name)
    case 'price-asc':
      return (a, b) => a.price - b.price
    case 'price-desc':
      return (a, b) => b.price - a.price
    case 'rating-desc':
      return (a, b) => b.rating - a.rating
    case 'newest':
      return (a, b) => b.addedAt.localeCompare(a.addedAt) || b.id - a.id
    case 'name-asc':
    default:
      return (a, b) => a.name.localeCompare(b.name)
  }
}

// Six filters: search text, category, form, manufacturer, availability, max price
function matches(medicine, { search, category, form, manufacturer, availability, maxPrice }) {
  const text = search.trim().toLowerCase()
  if (text) {
    const haystack = `${medicine.name} ${medicine.activeIngredient} ${medicine.manufacturer}`.toLowerCase()
    if (!haystack.includes(text)) return false
  }
  if (category && medicine.category !== category) return false
  if (form && medicine.form !== form) return false
  if (manufacturer && medicine.manufacturer !== manufacturer) return false
  if (availability === 'otc' && medicine.prescription) return false
  if (availability === 'rx' && !medicine.prescription) return false
  if (availability === 'in-stock' && medicine.inStock === 0) return false
  if (maxPrice && medicine.price > Number(maxPrice)) return false
  return true
}

// ---------- medicines (primary entity) ----------

/** GET /medicines?search=&category=&form=&manufacturer=&availability=&maxPrice=&sort=&page=&pageSize= */
export async function getMedicines(query = {}, { signal } = {}) {
  const {
    search = '',
    category = '',
    form = '',
    manufacturer = '',
    availability = 'all',
    maxPrice = '',
    sort = 'name-asc',
    page = 1,
    pageSize = 12,
  } = query

  const size = Math.min(MAX_PAGE_SIZE, Math.max(1, Number(pageSize) || 12))
  const all = await loadCatalog(signal)
  const filtered = all
    .filter((m) => matches(m, { search, category, form, manufacturer, availability, maxPrice }))
    .sort(compare(sort))

  const totalPages = Math.max(1, Math.ceil(filtered.length / size))
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages)
  const start = (safePage - 1) * size

  return {
    items: filtered.slice(start, start + size),
    total: filtered.length,
    page: safePage,
    pageSize: size,
    totalPages,
  }
}

/** GET /medicines/:id */
export async function getMedicineById(id, { signal } = {}) {
  const medicine = (await loadCatalog(signal)).find((m) => m.id === Number(id))
  if (!medicine) throw apiError('NotFoundError', `Medicine #${id} was not found.`)
  return medicine
}

/** GET /medicines?ids=… (used for favorites) */
export async function getMedicinesByIds(ids) {
  const wanted = ids.map(Number)
  return (await loadCatalog()).filter((m) => wanted.includes(m.id))
}

/** Other offers with the same active ingredient. */
export async function getAlternatives(id, activeIngredient, { signal } = {}) {
  const all = await loadCatalog(signal)
  return all
    .filter((m) => m.id !== Number(id) && m.activeIngredient === activeIngredient)
    .sort((a, b) => a.price - b.price)
    .slice(0, 4)
}

/** POST /medicines */
export async function createMedicine(data) {
  const name = data.name?.trim()
  if (!name) throw apiError('ValidationError', 'Name is required.')
  if (!(Number(data.price) > 0)) throw apiError('ValidationError', 'Price must be greater than 0.')

  const all = await loadCatalog()
  const medicine = {
    ...data,
    id: Math.max(0, ...all.map((m) => m.id)) + 1,
    name,
    price: Number(data.price),
    inStock: Number(data.inStock),
    rating: 0,
    addedAt: new Date().toISOString().slice(0, 10),
  }
  writeJSON(ADDED_KEY, [...readJSON(ADDED_KEY, []), medicine])
  return medicine
}

/** Removes everything the user added and all stock changes. */
export async function resetDatabase() {
  writeJSON(ADDED_KEY, [])
  writeJSON(STOCK_KEY, {})
  return { total: seedData.length }
}

// ---------- favorites (per user) ----------

export async function getFavorites(userId) {
  return readJSON(FAVORITES_KEY, {})[userId] ?? []
}

/** PUT /users/:id/favorites/:medicineId */
export async function setFavorite(userId, medicineId, on) {
  await findMedicine(medicineId)
  const all = readJSON(FAVORITES_KEY, {})
  const set = new Set(all[userId] ?? [])
  if (on) set.add(Number(medicineId))
  else set.delete(Number(medicineId))
  writeJSON(FAVORITES_KEY, { ...all, [userId]: [...set] })
  return [...set]
}

// ---------- orders (secondary entity, full CRUD, per user) ----------

function validateQuantity(quantity) {
  const n = Number(quantity)
  if (!Number.isInteger(n) || n < 1 || n > MAX_QUANTITY) {
    throw apiError('ValidationError', `Quantity must be a whole number from 1 to ${MAX_QUANTITY}.`)
  }
  return n
}

function findOwnedOrder(orders, orderId, userId) {
  const order = orders.find((o) => o.id === orderId)
  if (!order) throw apiError('NotFoundError', 'Order not found.')
  if (order.userId !== userId) throw apiError('ForbiddenError', 'You can change only your own orders.')
  return order
}

/** GET /users/:id/orders (read) */
export async function getOrders(userId) {
  return readJSON(ORDERS_KEY, [])
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** POST /orders (create). Buying reduces the stock. */
export async function createOrder(userId, medicineId, quantity) {
  const qty = validateQuantity(quantity)
  const medicine = await findMedicine(medicineId)
  if (qty > medicine.inStock) {
    throw apiError('ValidationError', `Only ${medicine.inStock} package(s) left in stock.`)
  }

  const stock = readJSON(STOCK_KEY, {})
  stock[medicine.id] = (stock[medicine.id] ?? 0) + qty
  writeJSON(STOCK_KEY, stock)

  const now = new Date().toISOString()
  const order = {
    id: newId('order'),
    userId,
    medicineId: medicine.id,
    medicineName: medicine.name,
    unitPrice: medicine.price,
    quantity: qty,
    createdAt: now,
    updatedAt: now,
  }
  writeJSON(ORDERS_KEY, [...readJSON(ORDERS_KEY, []), order])
  return order
}

/** PATCH /orders/:id (update the number of packages) */
export async function updateOrder(userId, orderId, { quantity }) {
  const orders = readJSON(ORDERS_KEY, [])
  const order = findOwnedOrder(orders, orderId, userId)
  const qty = validateQuantity(quantity)

  const medicine = await findMedicine(order.medicineId)
  const available = medicine.inStock + order.quantity // stock plus what this order already holds
  if (qty > available) {
    throw apiError('ValidationError', `Only ${available} package(s) available for this order.`)
  }

  const delta = qty - order.quantity
  const stock = readJSON(STOCK_KEY, {})
  stock[order.medicineId] = Math.max(0, (stock[order.medicineId] ?? 0) + delta)
  writeJSON(STOCK_KEY, stock)

  const updated = { ...order, quantity: qty, updatedAt: new Date().toISOString() }
  writeJSON(ORDERS_KEY, orders.map((o) => (o.id === orderId ? updated : o)))
  return updated
}

/** DELETE /orders/:id (cancel). The packages go back to stock. */
export async function deleteOrder(userId, orderId) {
  const orders = readJSON(ORDERS_KEY, [])
  const order = findOwnedOrder(orders, orderId, userId)

  const stock = readJSON(STOCK_KEY, {})
  stock[order.medicineId] = Math.max(0, (stock[order.medicineId] ?? 0) - order.quantity)
  writeJSON(STOCK_KEY, stock)

  writeJSON(ORDERS_KEY, orders.filter((o) => o.id !== orderId))
  return true
}
