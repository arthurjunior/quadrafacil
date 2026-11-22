import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { isDemoMode } from '@/services/appConfig'
import { authService } from '@/services/auth.service'
import type { SessionUser } from '@/types'

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

export interface AuthContextValue {
  status: AuthStatus
  user: SessionUser | null
  /** `true` quando o usuário autenticado é administrador. */
  isAdmin: boolean
  /** `true` quando a aplicação roda com dados fictícios. */
  demoMode: boolean
  signIn: (email: string, password: string) => Promise<SessionUser>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<SessionUser | null>(null)

  useEffect(() => {
    let active = true

    authService
      .getCurrentSession()
      .then((session) => {
        if (!active) return
        setUser(session)
        setStatus(session ? 'authenticated' : 'anonymous')
      })
      .catch(() => {
        if (!active) return
        setUser(null)
        setStatus('anonymous')
      })

    return () => {
      active = false
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const session = await authService.signIn(email, password)
    setUser(session)
    setStatus('authenticated')
    return session
  }, [])

  const signOut = useCallback(async () => {
    await authService.signOut()
    setUser(null)
    setStatus('anonymous')
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      isAdmin: user?.role === 'admin',
      demoMode: isDemoMode,
      signIn,
      signOut,
    }),
    [status, user, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
