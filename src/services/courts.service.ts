/** Serviço de quadras. */
import { isDemoMode } from '@/services/appConfig'
import { demoStore } from '@/services/demo/demoStore'
import { getSupabase } from '@/services/supabaseClient'
import type { Court } from '@/types'

export const courtsService = {
  async listCourts(condominiumId: string): Promise<Court[]> {
    if (isDemoMode) return demoStore.listCourts()

    const { data, error } = await getSupabase()
      .from('courts')
      .select('*')
      .eq('condominium_id', condominiumId)
      .order('display_order', { ascending: true })

    if (error) throw new Error(error.message)
    return (data ?? []) as Court[]
  },

  async getCourtById(courtId: string): Promise<Court | null> {
    if (isDemoMode) return demoStore.getCourt(courtId) ?? null

    const { data, error } = await getSupabase()
      .from('courts')
      .select('*')
      .eq('id', courtId)
      .maybeSingle<Court>()

    if (error) throw new Error(error.message)
    return data
  },
}
