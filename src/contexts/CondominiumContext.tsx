import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { condominiumSlug, isDemoMode } from '@/services/appConfig'
import { condominiumService } from '@/services/condominium.service'
import { courtsService } from '@/services/courts.service'
import type { Condominium, CondominiumRules, Court } from '@/types'
import { DEMO_SETTINGS } from '@/utils/constants'

export interface CondominiumContextValue {
  condominium: Condominium | null
  courts: Court[]
  rules: CondominiumRules
  loading: boolean
  error: string | null
  reload: () => Promise<void>
}

export const CondominiumContext = createContext<CondominiumContextValue | undefined>(undefined)

/**
 * Carrega o condomínio, as quadras e as regras de operação.
 *
 * Enquanto não há sessão, o condomínio é resolvido pelo slug configurado
 * (`VITE_DEMO_CONDOMINIUM_SLUG`), o que permite exibir o nome do residencial
 * já na tela de acesso.
 */
export function CondominiumProvider({ children }: { children: ReactNode }) {
  const [condominium, setCondominium] = useState<Condominium | null>(null)
  const [courts, setCourts] = useState<Court[]>([])
  const [rules, setRules] = useState<CondominiumRules>(DEMO_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const condo = await condominiumService.getCondominiumBySlug(condominiumSlug)
      setCondominium(condo)
      if (!condo) {
        setCourts([])
        setRules(DEMO_SETTINGS)
        return
      }
      const [courtList, condoRules] = await Promise.all([
        courtsService.listCourts(condo.id),
        condominiumService.getSettings(condo.id),
      ])
      setCourts(courtList)
      setRules(condoRules)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar os dados do condomínio.')
      if (isDemoMode) {
        setRules(DEMO_SETTINGS)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const value = useMemo<CondominiumContextValue>(
    () => ({ condominium, courts, rules, loading, error, reload: load }),
    [condominium, courts, rules, loading, error, load],
  )

  return <CondominiumContext.Provider value={value}>{children}</CondominiumContext.Provider>
}
