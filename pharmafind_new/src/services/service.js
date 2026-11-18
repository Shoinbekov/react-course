// Simulated REST API.
// The catalog is a static JSON file (public/api/medicines.json) that is loaded
// over the network and cached by the service worker (NetworkFirst).
// Medicines added by the user are kept in localStorage.
import seedData from '../data/medicines.json'

const STORAGE_KEY = 'pharmafind.added.v1'
const DATA_URL = `${import.meta.env.BASE_URL}api/medicines.json`

export const CATEGORIES = [...new Set(seedData.map((m) => m.category))].sort()
export const FORMS = [...new Set(seedData.map((m) => m.form))].sort()

export const SORT_OPTIONS = [
  { value: 'name-asc', label: 'Name: A → Z' },
  { value: 'name-desc', label: 'Name: Z → A' },
  { value: 'price-asc', label: 'Price: low → high' },
  { value: 'price-desc', label: 'Price: high → low' },
  { value: 'rating-desc', label: 'Rating: best first' },
  { value: 'newest', label: 'Newest first' },
]

// ---------- storage ----------

function readAdded() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeAdded(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // Storage can be unavailable (private mode). The app still works for this session.
  }
}

// Loads the catalog from the network (or from the service worker cache when offline).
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
  return [...catalog, ...readAdded()]
}

// ---------- errors ----------

class NotFoundError extends Error {
  constructor(message) {
    super(message)
    this.name = 'NotFoundError'
  }
}

class ValidationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'ValidationError'
  }
}

// ---------- query logic ----------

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

function matches(medicine, { search, category, form, availability, maxPrice }) {
  const text = search.trim().toLowerCase()
  if (text) {
    const haystack = `${medicine.name} ${medicine.activeIngredient} ${medicine.manufacturer}`.toLowerCase()
    if (!haystack.includes(text)) return false
  }
  if (category && medicine.category !== category) return false
  if (form && medicine.form !== form) return false
  if (availability === 'otc' && medicine.prescription) return false
  if (availability === 'rx' && !medicine.prescription) return false
  if (availability === 'in-stock' && medicine.inStock === 0) return false
  if (maxPrice && medicine.price > Number(maxPrice)) return false
  return true
}

// ---------- public API ----------

/** GET /medicines?search=&category=&form=&availability=&maxPrice=&sort=&page=&pageSize= */
export async function getMedicines(query = {}, { signal } = {}) {
  const {
    search = '',
    category = '',
    form = '',
    availability = 'all',
    maxPrice = '',
    sort = 'name-asc',
    page = 1,
    pageSize = 12,
  } = query

  const all = await loadCatalog(signal)
  const filtered = all
    .filter((m) => matches(m, { search, category, form, availability, maxPrice }))
    .sort(compare(sort))

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize

  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page: safePage,
    totalPages,
  }
}

/** GET /medicines/:id */
export async function getMedicineById(id, { signal } = {}) {
  const medicine = (await loadCatalog(signal)).find((m) => m.id === Number(id))
  if (!medicine) throw new NotFoundError(`Medicine #${id} was not found.`)
  return medicine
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
  if (!name) throw new ValidationError('Name is required.')
  if (!(Number(data.price) > 0)) throw new ValidationError('Price must be greater than 0.')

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
  writeAdded([...readAdded(), medicine])
  return medicine
}

/** Removes everything the user added. */
export async function resetDatabase() {
  writeAdded([])
  return { total: seedData.length }
}