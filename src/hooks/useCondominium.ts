import { useContext } from 'react'

import { CondominiumContext, type CondominiumContextValue } from '@/contexts/CondominiumContext'

/** Acessa os dados do condomínio atual. Deve ser usado dentro de `<CondominiumProvider>`. */
export function useCondominium(): CondominiumContextValue {
  const context = useContext(CondominiumContext)
  if (!context) throw new Error('useCondominium deve ser usado dentro de <CondominiumProvider>.')
  return context
}
