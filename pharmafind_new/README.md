# PharmaFind — medicine catalog for Almaty pharmacies

PharmaFind is a React single page application for searching and comparing medicines.
Users search the catalogue of 120 medicines, filter and sort it, open a medicine to see its details and
cheaper alternatives, sign up or log in, buy medicines (orders), keep favorites, and see statistics on a dashboard.
The app is installable as a PWA and keeps working offline for pages that were already opened.

**Live demo:** _add your Vercel URL here_
**Repository:** _add your GitHub URL here_

## Requirements checklist

| Requirement                                                            | Where it is implemented                                                                                                                              |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primary entity "Medicines", 120 records                                | `src/data/medicines.json`, `src/services/service.js`                                                                                                 |
| Search by server-style API with 5+ filters, sorting, pagination        | `getMedicines()` in `src/services/service.js`; filters in `src/components/FilterPanel.jsx`                                                           |
| Details endpoint by ID, 7+ fields                                      | `getMedicineById()`; `src/pages/MedicineDetailsPage.jsx`                                                                                             |
| Secondary entity "Orders" with full CRUD                               | `createOrder`, `getOrders`, `updateOrder`, `deleteOrder` in `service.js`; `src/pages/OrdersPage.jsx`                                                 |
| Custom business feature                                                | Buying a medicine creates an order and reduces the stock, visible in the catalogue, on the dashboard and in the profile (`src/hooks/usePersonal.js`) |
| Signup with password rules, login, logout, protected routes            | `src/pages/SignupPage.jsx`, `src/pages/LoginPage.jsx`, `src/components/ProtectedRoute.jsx`                                                           |
| Personal data stored per user and kept after logout                    | Favorites and orders are keyed by user ID in `service.js`                                                                                            |
| Profile with favorites and purchases                                   | `src/pages/ProfilePage.jsx`, `src/pages/OrdersPage.jsx`                                                                                              |
| Global state separate from UI state                                    | Redux Toolkit (`src/store`, `src/features`), React Context (`AuthContext`, `PersonalContext`)                                                        |
| 3+ custom hooks                                                        | `useDebouncedValue`, `useCatalogData` (data + loading/error), `useMedicine`, `useDashboardData`, `usePersonal` (business logic)                      |
| Lazy loading with `React.lazy` and `Suspense`                          | `src/App.jsx`, `src/components/RootLayout.jsx`                                                                                                       |
| Nested routes, dynamic routes, custom 404                              | `src/App.jsx` (`/items/:id`, `*` → `NotFoundPage`)                                                                                                   |
| Search params synced with URL                                          | `src/hooks/useCatalogQuery.js` (`useSearchParams`)                                                                                                   |
| Debounce                                                               | `src/hooks/useDebouncedValue.js` (400 ms)                                                                                                            |
| Stale responses and duplicate requests                                 | `condition` and `requestId` checks in `src/features/*/*Slice.js`                                                                                     |
| Dashboard: 4+ calculated stats, 2 breakdowns, interactive filters      | `src/pages/DashboardPage.jsx`, `src/features/dashboard/dashboardSelectors.js`                                                                        |
| PWA: manifest, service worker, offline page, status indicator, caching | `vite.config.js`, `public/manifest.json`, `src/pages/OfflinePage.jsx`, `src/components/ConnectionIndicator.jsx`                                      |
| Responsive layout                                                      | `src/styles/index.css`                                                                                                                               |

## Setup

Requirements: Node.js 20.19+ (or 22+) and npm.

```bash
npm install
cp .env.example .env.local      # Windows: copy .env.example .env.local
# fill in the Firebase values in .env.local
npm run dev                     # http://localhost:5173
```

Other scripts:

```bash
npm run lint      # ESLint
npm run build     # production build in dist/
npm run preview   # serve the production build
```

### Firebase setup

1. Create a project in the Firebase console and register a Web app.
2. Authentication → Sign-in method → enable **Email/Password** and **Google**.
3. Authentication → Settings → Authorized domains: add your Vercel domain (`localhost` is added by default).
4. Copy the Web app config values into `.env.local`.

### Environment variables

| Variable                            | Description                  |
| ----------------------------------- | ---------------------------- |
| `VITE_FIREBASE_API_KEY`             | Firebase Web API key         |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Firebase auth domain         |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase project ID          |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Firebase storage bucket      |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID`              | Firebase app ID              |

`.env.local` is not committed to git. On Vercel, add the same variables in
Project → Settings → Environment Variables (type **Plain text**; "Secret" is not allowed for `VITE_` variables), then redeploy.

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Vercel → Add New → Project → import the repository.
3. Framework preset **Vite**, build command `npm run build`, output directory `dist`.
4. Add the six `VITE_FIREBASE_*` variables and deploy.

The app uses `HashRouter` and `base: './'`, so every page (for example `/#/items/5`) works after a refresh without server rewrites.

## Pages

| Route                   | Page                                                       | Access                      |
| ----------------------- | ---------------------------------------------------------- | --------------------------- |
| `/#/`                   | Home                                                       | public                      |
| `/#/items`              | Catalogue: search, filters, sorting, page size, pagination | public                      |
| `/#/items/:id`          | Medicine details, Buy, favorites, alternatives             | public (buying needs login) |
| `/#/dashboard`          | Statistics and breakdowns                                  | public                      |
| `/#/add`                | Add a medicine (validated form)                            | public                      |
| `/#/about`              | About the project                                          | public                      |
| `/#/login`, `/#/signup` | Authentication                                             | public                      |
| `/#/orders`             | My orders: list, change quantity, cancel (CRUD)            | login required              |
| `/#/profile`            | Account, favorites, purchase summary                       | login required              |
| `/#/offline`            | Offline page                                               | public                      |
| anything else           | 404 page                                                   | public                      |

## Simulated API

The "server" is `src/services/service.js`. Every function returns a Promise, data is JSON, and
the catalogue is loaded over HTTP from `public/api/medicines.json` (so the service worker can cache it).
User data (added medicines, stock changes, orders, favorites) is stored in `localStorage`
under the keys `pharmafind.*.v1`. Components never use `localStorage` directly.

### Medicines (primary entity)

| Function                                            | Imitates                     | Parameters / result                                                                                                                                                                                                                                                                  |
| --------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `getMedicines(query, { signal })`                   | `GET /medicines`             | `search`, `category`, `form`, `manufacturer`, `availability` (`all`, `in-stock`, `otc`, `rx`), `maxPrice`, `sort` (`name-asc`, `name-desc`, `price-asc`, `price-desc`, `rating-desc`, `newest`), `page`, `pageSize` (1–1000). Returns `{ items, total, page, pageSize, totalPages }` |
| `getMedicineById(id, { signal })`                   | `GET /medicines/:id`         | returns one medicine; throws `NotFoundError` for an unknown ID                                                                                                                                                                                                                       |
| `getMedicinesByIds(ids)`                            | `GET /medicines?ids=`        | medicines with the given IDs (favorites)                                                                                                                                                                                                                                             |
| `getAlternatives(id, activeIngredient, { signal })` | `GET /medicines?ingredient=` | up to 4 cheaper or other offers with the same active ingredient                                                                                                                                                                                                                      |
| `createMedicine(data)`                              | `POST /medicines`            | validates name and price; throws `ValidationError`                                                                                                                                                                                                                                   |
| `resetDatabase()`                                   | `POST /reset`                | removes added medicines and stock changes                                                                                                                                                                                                                                            |

### Favorites (per user)

| Function                              | Imitates                               | Result                |
| ------------------------------------- | -------------------------------------- | --------------------- |
| `getFavorites(userId)`                | `GET /users/:id/favorites`             | array of medicine IDs |
| `setFavorite(userId, medicineId, on)` | `PUT /users/:id/favorites/:medicineId` | updated array of IDs  |

### Orders (secondary entity, full CRUD, per user)

| Function                                     | Operation                          | Rules                                                    |
| -------------------------------------------- | ---------------------------------- | -------------------------------------------------------- |
| `getOrders(userId)`                          | **Read** — `GET /users/:id/orders` | newest first                                             |
| `createOrder(userId, medicineId, quantity)`  | **Create** — `POST /orders`        | quantity 1–99; not more than the stock; stock is reduced |
| `updateOrder(userId, orderId, { quantity })` | **Update** — `PATCH /orders/:id`   | owner only; the stock is adjusted by the difference      |
| `deleteOrder(userId, orderId)`               | **Delete** — `DELETE /orders/:id`  | owner only; the packages go back to stock                |

Errors are `Error` objects with a `name`: `NotFoundError`, `ValidationError`, `ForbiddenError`.

## Caching and state

- **Redux catalogue cache:** the list request key is compared with the last successful key (`condition`), so the same query is not sent twice.
  Each response is accepted only if its `requestId` is the latest one (stale responses are ignored).
- **Redux invalidation:** after a purchase, changing or cancelling an order, the catalogue, dashboard and alternatives are invalidated,
  so the stock shown everywhere is up to date.
- **Service worker (Workbox):** the app shell and the catalogue JSON use NetworkFirst (`public/api/medicines.json`, 3 s timeout, 24 h);
  images and fonts use CacheFirst (30 days).

| State                                                 | Where                                                 |
| ----------------------------------------------------- | ----------------------------------------------------- |
| Catalogue list, details, dashboard data, alternatives | Redux (`src/features`)                                |
| Authentication (current user)                         | `AuthContext` (`src/context/AuthContext.jsx`)         |
| Favorites and orders of the signed-in user            | `PersonalContext` (`src/context/PersonalContext.jsx`) |
| Search, filters, sort, page                           | URL query parameters                                  |
| Form values, quantity to buy                          | component state                                       |

## Custom hooks

| Hook                | Type               | Purpose                                                                |
| ------------------- | ------------------ | ---------------------------------------------------------------------- |
| `useDebouncedValue` | debounce           | delays the search text by 400 ms                                       |
| `useCatalogData`    | data fetching      | loads the list with loading / error / data states from Redux           |
| `useCatalogQuery`   | URL state          | reads and writes filters, sort, page size and page in the URL          |
| `useMedicine`       | data fetching      | loads one medicine; maps `NotFoundError` to a not-found state          |
| `useDashboardData`  | data + calculation | loads all medicines, statistics come from memoized selectors           |
| `usePersonal`       | business logic     | rules for favorites and purchases, quantity checks, Redux invalidation |
| `useAuth`           | context            | current user and auth functions                                        |
| `useOnlineStatus`   | browser state      | online / offline indicator                                             |

## Project structure

```
src/
├── App.jsx                     routes (nested, lazy, protected, 404)
├── main.jsx                    providers: Redux → Auth → Personal → Router
├── firebase.js                 Firebase initialization
├── services/
│   ├── service.js              simulated API (medicines, favorites, orders)
│   └── authService.js          Firebase Auth calls and error messages
├── context/                    AuthContext, PersonalContext (+ context objects)
├── store/index.js              Redux store
├── features/                   Redux slices and selectors
│   ├── catalog/
│   ├── medicines/
│   ├── dashboard/
│   └── alternatives/
├── hooks/                      custom hooks (see table above)
├── pages/                      one file per page
├── components/                 reusable UI components
├── data/medicines.json         seed catalogue (120 medicines)
├── utils/format.js             price and date formatting
└── styles/index.css            responsive styles
```

## Offline and installation

- Install: the browser offers "Install app" (manifest in `public/manifest.json`, icons 192 and 512 px).
- After the first visit, the app shell and the catalogue are cached. Pages that were opened before work offline.
- The connection indicator in the corner shows whether the browser is online.
- Login and signup need the internet (Firebase). When offline they redirect to `/#/offline`.
- New versions are offered through the update prompt (`src/components/PwaUpdatePrompt.jsx`).

## Known limitations

- The API is simulated in the browser: data is per browser, not shared between devices.
- Medicine data is demo data, not medical advice.
