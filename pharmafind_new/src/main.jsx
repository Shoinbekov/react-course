import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { PersonalProvider } from './context/PersonalContext'
import { store } from './store'
import PwaUpdatePrompt from './components/PwaUpdatePrompt'
import ConnectionIndicator from './components/ConnectionIndicator'
import './styles/index.css'

// HashRouter (URLs like /#/items/5) works on any static hosting
// without extra server configuration, so refreshing a details page never gives 404.
// Provider (Redux) → AuthProvider (who is logged in) → PersonalProvider (their favorites and orders).
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <AuthProvider>
        <PersonalProvider>
          <HashRouter>
            <App />
            <PwaUpdatePrompt />
            <ConnectionIndicator />
          </HashRouter>
        </PersonalProvider>
      </AuthProvider>
    </Provider>
  </StrictMode>,
)
