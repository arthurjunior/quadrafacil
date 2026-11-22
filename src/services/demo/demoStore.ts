/**
 * Store em memória do MODO DEMONSTRAÇÃO.
 *
 * Fornece quadras, moradores, reservas e bloqueios fictícios para apresentar a
 * interface sem depender do Supabase. Nenhum dado aqui é real.
 *
 * Em produção este arquivo não é utilizado (ver `isDemoMode`).
 */
import { addDays } from 'date-fns'
import { formatInTimeZone } from 'date-fns-tz'

import type {
  Condominium,
  CondominiumRules,
  Court,
  CourtBlock,
  Profile,
  Reservation,
  ReservationView,
  Sport,
} from '@/types'
import { DEMO_CONDOMINIUM, DEMO_SETTINGS, TIMEZONE } from '@/utils/constants'

const CONDOMINIUM_ID = 'demo-condominium-marina-rio-belo'
const MANAUS_OFFSET = '-04:00'

/** Não representa nenhuma informação oficial do condomínio. */
const DEMO_NOTICE = 'Dados fictícios de demonstração.'

function manausIso(dayOffset: number, time: string): string {
  const dayKey = formatInTimeZone(addDays(new Date(), dayOffset), TIMEZONE, 'yyyy-MM-dd')
  return `${dayKey}T${time}:00${MANAUS_OFFSET}`
}

const condominium: Condominium = {
  id: CONDOMINIUM_ID,
  name: DEMO_CONDOMINIUM.name,
  slug: DEMO_CONDOMINIUM.slug,
  status: 'active',
  created_at: new Date().toISOString(),
}

let settings: CondominiumRules = { ...DEMO_SETTINGS }

const profiles: Profile[] = [
  {
    id: 'demo-user-admin',
    condominium_id: CONDOMINIUM_ID,
    full_name: 'Administração Demonstração',
    email: 'admin@demo.local',
    phone: null,
    unit: 'Administração',
    role: 'admin',
    status: 'active',
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-user-resident',
    condominium_id: CONDOMINIUM_ID,
    full_name: 'Morador Demonstração',
    email: 'morador@demo.local',
    phone: null,
    unit: 'Bloco A · 101',
    role: 'resident',
    status: 'active',
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-user-neighbor',
    condominium_id: CONDOMINIUM_ID,
    full_name: 'Vizinho Demonstração',
    email: 'vizinho@demo.local',
    phone: null,
    unit: 'Bloco B · 202',
    role: 'resident',
    status: 'active',
    created_at: new Date().toISOString(),
  },
]

const courts: Court[] = [
  {
    id: 'court-tenis-01',
    condominium_id: CONDOMINIUM_ID,
    name: 'Tênis 01',
    category: 'tennis',
    description: 'Quadra destinada à prática de tênis.',
    supported_sports: ['tennis'],
    status: 'available',
    display_order: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: 'court-tenis-02',
    condominium_id: CONDOMINIUM_ID,
    name: 'Tênis 02',
    category: 'tennis',
    description: 'Quadra destinada à prática de tênis.',
    supported_sports: ['tennis'],
    status: 'available',
    display_order: 2,
    created_at: new Date().toISOString(),
  },
  {
    id: 'court-poliesportiva',
    condominium_id: CONDOMINIUM_ID,
    name: 'Poliesportiva',
    category: 'multi_sport',
    description: 'Quadra destinada a esportes coletivos.',
    supported_sports: ['futsal', 'basketball'],
    status: 'available',
    display_order: 3,
    created_at: new Date().toISOString(),
  },
  {
    id: 'court-areia-01',
    condominium_id: CONDOMINIUM_ID,
    name: 'Areia 01',
    category: 'sand',
    description: 'Quadra de areia destinada a esportes de praia.',
    supported_sports: ['beach_volleyball'],
    status: 'available',
    display_order: 4,
    created_at: new Date().toISOString(),
  },
  {
    id: 'court-areia-02',
    condominium_id: CONDOMINIUM_ID,
    name: 'Areia 02',
    category: 'sand',
    description: 'Quadra de areia destinada a esportes de praia.',
    supported_sports: ['beach_volleyball'],
    status: 'maintenance',
    display_order: 5,
    created_at: new Date().toISOString(),
  },
]

function buildReservation(
  id: string,
  courtId: string,
  userId: string,
  sport: Sport,
  dayOffset: number,
  start: string,
  end: string,
  status: Reservation['status'] = 'confirmed',
): Reservation {
  const created = new Date().toISOString()
  return {
    id,
    condominium_id: CONDOMINIUM_ID,
    court_id: courtId,
    user_id: userId,
    sport,
    start_at: manausIso(dayOffset, start),
    end_at: manausIso(dayOffset, end),
    status,
    notes: null,
    created_at: created,
    updated_at: created,
  }
}

const reservations: Reservation[] = [
  buildReservation('demo-res-01', 'court-poliesportiva', 'demo-user-resident', 'futsal', 0, '18:00', '19:00'),
  buildReservation('demo-res-02', 'court-poliesportiva', 'demo-user-neighbor', 'basketball', 0, '19:00', '20:00'),
  buildReservation('demo-res-03', 'court-tenis-01', 'demo-user-resident', 'tennis', 1, '07:00', '08:00'),
  buildReservation('demo-res-04', 'court-areia-01', 'demo-user-neighbor', 'beach_volleyball', 3, '20:00', '21:00'),
  buildReservation('demo-res-05', 'court-tenis-02', 'demo-user-resident', 'tennis', -2, '10:00', '11:00', 'completed'),
  buildReservation('demo-res-06', 'court-tenis-01', 'demo-user-neighbor', 'tennis', -4, '17:00', '18:00', 'cancelled'),
]

const blocks: CourtBlock[] = [
  {
    id: 'demo-block-01',
    condominium_id: CONDOMINIUM_ID,
    court_id: 'court-tenis-02',
    start_at: manausIso(1, '12:00'),
    end_at: manausIso(1, '14:00'),
    reason: 'Bloqueio de demonstração',
    created_by: 'demo-user-admin',
    created_at: new Date().toISOString(),
  },
]

/** Contas de acesso do modo demonstração (senha única, apenas para apresentação). */
export const DEMO_ACCOUNTS = [
  { email: 'morador@demo.local', password: 'demo1234', userId: 'demo-user-resident', label: 'Morador' },
  { email: 'admin@demo.local', password: 'demo1234', userId: 'demo-user-admin', label: 'Administrador' },
] as const

export const demoStore = {
  notice: DEMO_NOTICE,

  getCondominium(): Condominium {
    return condominium
  },

  getSettings(): CondominiumRules {
    return { ...settings }
  },

  updateSettings(next: CondominiumRules): CondominiumRules {
    settings = { ...next }
    return { ...settings }
  },

  listCourts(): Court[] {
    return [...courts].sort((a, b) => a.display_order - b.display_order)
  },

  getCourt(id: string): Court | undefined {
    return courts.find((court) => court.id === id)
  },

  listProfiles(): Profile[] {
    return [...profiles]
  },

  getProfile(id: string): Profile | undefined {
    return profiles.find((profile) => profile.id === id)
  },

  findProfileByEmail(email: string): Profile | undefined {
    return profiles.find((profile) => profile.email.toLowerCase() === email.toLowerCase())
  },

  listReservations(): Reservation[] {
    return [...reservations]
  },

  listReservationViews(): ReservationView[] {
    return reservations
      .map((reservation) => {
        const court = courts.find((item) => item.id === reservation.court_id)
        const resident = profiles.find((item) => item.id === reservation.user_id)
        if (!court || !resident) return null
        return {
          ...reservation,
          court,
          resident: {
            id: resident.id,
            full_name: resident.full_name,
            email: resident.email,
            unit: resident.unit,
          },
        }
      })
      .filter((item): item is ReservationView => item !== null)
  },

  listBlocks(): CourtBlock[] {
    return [...blocks]
  },

  /** Emula a checagem de conflito que será garantida pelo PostgreSQL. */
  hasConflict(courtId: string, startAt: string, endAt: string): boolean {
    const start = new Date(startAt).getTime()
    const end = new Date(endAt).getTime()
    const overlaps = (from: string, to: string) =>
      new Date(from).getTime() < end && new Date(to).getTime() > start

    return (
      reservations.some(
        (item) => item.court_id === courtId && item.status === 'confirmed' && overlaps(item.start_at, item.end_at),
      ) || blocks.some((item) => item.court_id === courtId && overlaps(item.start_at, item.end_at))
    )
  },

  createReservation(input: {
    courtId: string
    userId: string
    sport: Sport
    startAt: string
    endAt: string
  }): Reservation {
    if (this.hasConflict(input.courtId, input.startAt, input.endAt)) {
      throw new Error('Este horário acabou de ser reservado por outro morador.')
    }
    const created = new Date().toISOString()
    const reservation: Reservation = {
      id: `demo-res-${Math.random().toString(36).slice(2, 8)}`,
      condominium_id: CONDOMINIUM_ID,
      court_id: input.courtId,
      user_id: input.userId,
      sport: input.sport,
      start_at: input.startAt,
      end_at: input.endAt,
      status: 'confirmed',
      notes: null,
      created_at: created,
      updated_at: created,
    }
    reservations.push(reservation)
    return reservation
  },

  cancelReservation(id: string): void {
    const reservation = reservations.find((item) => item.id === id)
    if (!reservation) throw new Error('Reserva não encontrada.')
    reservation.status = 'cancelled'
    reservation.updated_at = new Date().toISOString()
  },

  createBlock(input: {
    courtId: string
    startAt: string
    endAt: string
    reason: string | null
    createdBy: string
  }): CourtBlock {
    if (this.hasConflict(input.courtId, input.startAt, input.endAt)) {
      throw new Error('Já existe uma reserva ou bloqueio neste intervalo.')
    }
    const block: CourtBlock = {
      id: `demo-block-${Math.random().toString(36).slice(2, 8)}`,
      condominium_id: CONDOMINIUM_ID,
      court_id: input.courtId,
      start_at: input.startAt,
      end_at: input.endAt,
      reason: input.reason,
      created_by: input.createdBy,
      created_at: new Date().toISOString(),
    }
    blocks.push(block)
    return block
  },
}
