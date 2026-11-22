import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App.tsx'
import { AuthProvider } from '@/contexts/AuthContext'
import { CondominiumProvider } from '@/contexts/CondominiumContext'
import './styles/globals.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <CondominiumProvider>
        <App />
      </CondominiumProvider>
    </AuthProvider>
  </StrictMode>,
)
