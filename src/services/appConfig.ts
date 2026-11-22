/**
 * Configuração de ambiente do frontend.
 *
 * O QuadraFácil pode rodar em dois modos:
 *  - `supabase`: conectado ao backend real (Supabase/PostgreSQL).
 *  - `demo`:     dados fictícios em memória, sem backend. Usado apenas para
 *                apresentações e desenvolvimento de interface.
 *
 * O modo demonstração NUNCA deve ser habilitado em produção.
 */

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

/** `true` quando as credenciais públicas do Supabase estão preenchidas. */
export const isSupabaseConfigured =
  rawUrl.startsWith('https://') && rawAnonKey.length > 20 && !rawUrl.includes('SEU-PROJETO')

const demoFlag = import.meta.env.VITE_ENABLE_DEMO_MODE?.trim().toLowerCase()

/**
 * `true` quando a aplicação deve usar dados fictícios.
 * Se o Supabase não estiver configurado, o modo demonstração é ativado
 * automaticamente para que a interface continue navegável.
 */
export const isDemoMode = demoFlag === 'true' || (demoFlag !== 'false' && !isSupabaseConfigured)

/** Slug do condomínio do ambiente atual. */
export const condominiumSlug =
  import.meta.env.VITE_DEMO_CONDOMINIUM_SLUG?.trim() || 'residencial-marina-rio-belo'

export const env = {
  supabaseUrl: rawUrl,
  supabaseAnonKey: rawAnonKey,
} as const
