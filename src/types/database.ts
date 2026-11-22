/**
 * Tipos do domínio QuadraFácil.
 *
 * Os nomes de campos espelham exatamente as colunas planejadas no PostgreSQL
 * (ver `docs/DATABASE.md`), de forma que as respostas do Supabase possam ser
 * usadas sem camadas de tradução.
 */

/** Perfil de acesso do usuário. */
export type UserRole = 'resident' | 'admin'

/** Status genérico de registros que podem ser habilitados/desabilitados. */
export type RecordStatus = 'active' | 'inactive' | 'suspended'

/** Situação de uma quadra. */
export type CourtStatus = 'available' | 'maintenance' | 'unavailable'

/** Situação de uma reserva. */
export type ReservationStatus = 'confirmed' | 'cancelled' | 'completed'

/** Categoria comercial/esportiva da quadra. */
export type CourtCategory = 'tennis' | 'multi_sport' | 'sand'

/** Modalidades suportadas. */
export type Sport = 'tennis' | 'futsal' | 'basketball' | 'beach_volleyball'

/** Estado visual de um intervalo de horário no calendário de reservas. */
export type TimeSlotState =
  | 'available'
  | 'reserved'
  | 'blocked'
  | 'unavailable'
  | 'past'

export interface Condominium {
  id: string
  name: string
  slug: string
  status: RecordStatus
  created_at: string
}

export interface Profile {
  id: string
  condominium_id: string
  full_name: string
  email: string
  phone: string | null
  /** Unidade/bloco do morador (uso futuro). */
  unit: string | null
  role: UserRole
  status: RecordStatus
  created_at: string
}

export interface Court {
  id: string
  condominium_id: string
  name: string
  category: CourtCategory
  description: string | null
  supported_sports: Sport[]
  status: CourtStatus
  /** Ordem de exibição no catálogo. */
  display_order: number
  created_at: string
}

export interface Reservation {
  id: string
  condominium_id: string
  court_id: string
  user_id: string
  sport: Sport
  start_at: string
  end_at: string
  status: ReservationStatus
  notes: string | null
  created_at: string
  updated_at: string
}

export interface CourtBlock {
  id: string
  condominium_id: string
  court_id: string
  start_at: string
  end_at: string
  reason: string | null
  created_by: string
  created_at: string
}

/**
 * Configurações operacionais por condomínio.
 * Valores iniciais são provisórios de demonstração (ver `DEMO_SETTINGS`).
 */
export interface CondominiumRules {
  /** Duração de cada reserva, em minutos. */
  slot_duration_minutes: number
  /** Máximo de reservas ativas simultâneas por morador. */
  max_active_reservations_per_user: number
  /** Antecedência máxima (dias) para agendar. */
  max_advance_days: number
  /** Antecedência mínima (horas) para cancelar uma reserva. */
  min_cancel_hours: number
  /** Horário de abertura no formato HH:mm (timezone America/Manaus). */
  opening_time: string
  /** Horário de fechamento no formato HH:mm (timezone America/Manaus). */
  closing_time: string
  /** Dias da semana disponíveis (0 = domingo ... 6 = sábado). */
  available_weekdays: number[]
}

export interface CondominiumSettings {
  id: string
  condominium_id: string
  settings: CondominiumRules
  updated_at: string
}

/** Reserva já "hidratada" com dados da quadra e do morador para exibição. */
export interface ReservationView extends Reservation {
  court: Court
  resident: Pick<Profile, 'id' | 'full_name' | 'email' | 'unit'>
}

/** Usuário autenticado na sessão atual. */
export interface SessionUser {
  id: string
  email: string
  fullName: string
  role: UserRole
  condominiumId: string
  unit: string | null
}
