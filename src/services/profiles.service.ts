/** Serviço de perfis (moradores e administradores). */
import { isDemoMode } from '@/services/appConfig'
import { demoStore } from '@/services/demo/demoStore'
import { getSupabase } from '@/services/supabaseClient'
import type { Profile, UserRole } from '@/types'

export const profilesService = {
  async listProfiles(condominiumId: string, role?: UserRole): Promise<Profile[]> {
    if (isDemoMode) {
      const profiles = demoStore.listProfiles()
      return role ? profiles.filter((profile) => profile.role === role) : profiles
    }

    let query = getSupabase()
      .from('profiles')
      .select('*')
      .eq('condominium_id', condominiumId)
      .order('full_name', { ascending: true })

    if (role) query = query.eq('role', role)

    const { data, error } = await query
    if (error) throw new Error(error.message)
    return (data ?? []) as Profile[]
  },
}
