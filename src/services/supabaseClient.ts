import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { env, isSupabaseConfigured } from '@/services/appConfig'

/**
 * Cliente público do Supabase.
 *
 * Usa apenas a chave `anon`: todo o controle de acesso é feito por
 * Row Level Security (RLS) no PostgreSQL. A `service_role` key NUNCA é usada
 * no frontend.
 *
 * É `null` quando o projeto não está configurado (modo demonstração).
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'quadrafacil.auth',
      },
    })
  : null

/** Retorna o cliente Supabase ou lança erro se não estiver configurado. */
export function getSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.',
    )
  }
  return supabase
}
