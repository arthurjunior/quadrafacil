/**
 * Serviço de autenticação.
 *
 * Encapsula o Supabase Auth (e-mail + senha) e mantém, no modo demonstração,
 * uma sessão fictícia persistida em `localStorage`.
 *
 * O papel (morador/administrador) NUNCA é decidido pelo frontend: ele é lido
 * da tabela `profiles`, protegida por RLS. Ver `docs/SECURITY.md`.
 */
import { isDemoMode } from '@/services/appConfig'
import { DEMO_ACCOUNTS, demoStore } from '@/services/demo/demoStore'
import { getSupabase } from '@/services/supabaseClient'
import type { Profile, SessionUser } from '@/types'

const DEMO_SESSION_KEY = 'quadrafacil.demo.session'

function toSessionUser(profile: Profile): SessionUser {
  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role: profile.role,
    condominiumId: profile.condominium_id,
    unit: profile.unit,
  }
}

function readDemoSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY)
    return raw ? (JSON.parse(raw) as SessionUser) : null
  } catch {
    return null
  }
}

function writeDemoSession(session: SessionUser | null): void {
  if (session) localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session))
  else localStorage.removeItem(DEMO_SESSION_KEY)
}

export const authService = {
  async signIn(email: string, password: string): Promise<SessionUser> {
    if (isDemoMode) {
      const account = DEMO_ACCOUNTS.find(
        (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password,
      )
      if (!account) throw new Error('E-mail ou senha inválidos.')
      const profile = demoStore.getProfile(account.userId)
      if (!profile) throw new Error('Perfil de demonstração não encontrado.')
      const session = toSessionUser(profile)
      writeDemoSession(session)
      return session
    }

    const { data, error } = await getSupabase().auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) throw new Error(error.message)

    // O papel e o condomínio são obtidos da tabela `profiles`.
    const { data: profile, error: profileError } = await getSupabase()
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single<Profile>()

    if (profileError || !profile) {
      await getSupabase().auth.signOut()
      throw new Error('Perfil não encontrado. Procure a administração do condomínio.')
    }
    if (profile.status !== 'active') {
      await getSupabase().auth.signOut()
      throw new Error('Seu acesso está inativo. Procure a administração do condomínio.')
    }
    return toSessionUser(profile)
  },

  async signOut(): Promise<void> {
    if (isDemoMode) {
      writeDemoSession(null)
      return
    }
    await getSupabase().auth.signOut()
  },

  async getCurrentSession(): Promise<SessionUser | null> {
    if (isDemoMode) return readDemoSession()

    const { data } = await getSupabase().auth.getSession()
    if (!data.session) return null

    const { data: profile } = await getSupabase()
      .from('profiles')
      .select('*')
      .eq('id', data.session.user.id)
      .single<Profile>()

    return profile ? toSessionUser(profile) : null
  },
}
