/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL do projeto Supabase (ex.: https://xxxxxxxx.supabase.co) */
  readonly VITE_SUPABASE_URL?: string
  /** Chave pública anon do Supabase (segura para uso no frontend) */
  readonly VITE_SUPABASE_ANON_KEY?: string
  /** Slug do condomínio do ambiente de demonstração */
  readonly VITE_DEMO_CONDOMINIUM_SLUG?: string
  /** Liga/desliga o modo demonstração com dados fictícios ("true" | "false") */
  readonly VITE_ENABLE_DEMO_MODE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
