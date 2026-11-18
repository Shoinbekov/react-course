import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import './styles/index.css'
import PwaUpdatePrompt from './components/PwaUpdatePrompt'
import ConnectionIndicator from './components/ConnectionIndicator'

// Cache defaults for every query. A query's data is "fresh" for 5 minutes;
// after that it is shown from cache but refetched in the background.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

// HashRouter (URLs like /#/items/5) works on any static hosting
// without extra server configuration, so refreshing a details page never gives 404.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <HashRouter>
          <App />
          <PwaUpdatePrompt />
          <ConnectionIndicator />
        </HashRouter>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
