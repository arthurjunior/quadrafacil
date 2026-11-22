import type {
  CondominiumRules,
  CourtCategory,
  CourtStatus,
  ReservationStatus,
  Sport,
  TimeSlotState,
  UserRole,
} from '@/types'

/* ==========================================================================
   Identidade do produto
   ========================================================================== */
export const APP_NAME = 'QuadraFácil'
export const APP_TAGLINE = 'Reserva de quadras sem complicação'
export const COMPANY_NAME = 'DataShield Serviços de TI'
export const COMPANY_SIGNATURE = 'Uma solução DataShield'

/** Timezone oficial de operação do sistema. */
export const TIMEZONE = 'America/Manaus'

/** Localização padrão da interface. */
export const LOCALE = 'pt-BR'

/* ==========================================================================
   Ambiente de demonstração
   ========================================================================== */
export const DEMO_CONDOMINIUM = {
  slug: 'residencial-marina-rio-belo',
  name: 'Residencial Marina Rio Belo',
} as const

/* ==========================================================================
   Rótulos de exibição (código interno em inglês -> interface em pt-BR)
   ========================================================================== */
export const COURT_CATEGORY_LABELS: Record<CourtCategory, string> = {
  tennis: 'Tênis',
  multi_sport: 'Futsal/Basquete',
  sand: 'Areia',
}

export const SPORT_LABELS: Record<Sport, string> = {
  tennis: 'Tênis',
  futsal: 'Futsal',
  basketball: 'Basquete',
  beach_volleyball: 'Vôlei de Areia',
}

export const COURT_STATUS_LABELS: Record<CourtStatus, string> = {
  available: 'Disponível',
  maintenance: 'Em manutenção',
  unavailable: 'Indisponível',
}

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
  completed: 'Concluída',
}

export const ROLE_LABELS: Record<UserRole, string> = {
  resident: 'Morador',
  admin: 'Administrador',
}

export const SLOT_STATE_LABELS: Record<TimeSlotState, string> = {
  available: 'Disponível',
  reserved: 'Reservado',
  blocked: 'Bloqueado',
  unavailable: 'Indisponível',
  past: 'Encerrado',
}

/* ==========================================================================
   Regras provisórias de demonstração
   --------------------------------------------------------------------------
   IMPORTANTE: os valores abaixo NÃO representam as regras oficiais do
   Residencial Marina Rio Belo. São parâmetros fictícios para apresentação e
   devem ser ajustados pelo administrador na tela de Configurações.
   ========================================================================== */
export const DEMO_SETTINGS: CondominiumRules = {
  slot_duration_minutes: 60,
  max_active_reservations_per_user: 3,
  max_advance_days: 14,
  min_cancel_hours: 2,
  opening_time: '06:00',
  closing_time: '22:00',
  available_weekdays: [0, 1, 2, 3, 4, 5, 6],
}

/** Aviso exibido na interface enquanto as regras forem provisórias. */
export const DEMO_SETTINGS_NOTICE =
  'Regras de demonstração — serão substituídas pelas regras oficiais do condomínio.'

export const WEEKDAY_LABELS = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
] as const

export const WEEKDAY_SHORT_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const

/* ==========================================================================
   Rotas da aplicação
   ========================================================================== */
export const ROUTES = {
  login: '/login',
  resident: {
    root: '/app',
    courts: '/app/quadras',
    courtDetail: '/app/quadras/:courtId',
    reservations: '/app/reservas',
    profile: '/app/perfil',
  },
  admin: {
    root: '/admin',
    reservations: '/admin/reservas',
    courts: '/admin/quadras',
    residents: '/admin/moradores',
    blocks: '/admin/bloqueios',
    settings: '/admin/configuracoes',
  },
} as const

export function courtDetailPath(courtId: string): string {
  return `/app/quadras/${courtId}`
}
