/** Serviço de configurações operacionais e do condomínio. */
import { isDemoMode } from '@/services/appConfig'
import { demoStore } from '@/services/demo/demoStore'
import { getSupabase } from '@/services/supabaseClient'
import type { Condominium, CondominiumRules, CondominiumSettings } from '@/types'

export const condominiumService = {
  async getCondominium(condominiumId: string): Promise<Condominium | null> {
    if (isDemoMode) return demoStore.getCondominium()

    const { data, error } = await getSupabase()
      .from('condominiums')
      .select('*')
      .eq('id', condominiumId)
      .maybeSingle<Condominium>()

    if (error) throw new Error(error.message)
    return data
  },

  async getCondominiumBySlug(slug: string): Promise<Condominium | null> {
    if (isDemoMode) return demoStore.getCondominium()

    const { data, error } = await getSupabase()
      .from('condominiums')
      .select('*')
      .eq('slug', slug)
      .maybeSingle<Condominium>()

    if (error) throw new Error(error.message)
    return data
  },

  async getSettings(condominiumId: string): Promise<CondominiumRules> {
    if (isDemoMode) return demoStore.getSettings()

    const { data, error } = await getSupabase()
      .from('condominium_settings')
      .select('*')
      .eq('condominium_id', condominiumId)
      .maybeSingle<CondominiumSettings>()

    if (error) throw new Error(error.message)
    return data?.settings ?? demoStore.getSettings()
  },

  async updateSettings(condominiumId: string, rules: CondominiumRules): Promise<CondominiumRules> {
    if (isDemoMode) return demoStore.updateSettings(rules)

    const { data, error } = await getSupabase()
      .from('condominium_settings')
      .upsert(
        { condominium_id: condominiumId, settings: rules, updated_at: new Date().toISOString() },
        { onConflict: 'condominium_id' },
      )
      .select()
      .single<CondominiumSettings>()

    if (error) throw new Error(error.message)
    return data.settings
  },
}
