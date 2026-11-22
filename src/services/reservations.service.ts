/**
 * Serviço de reservas e bloqueios.
 *
 * A validação de conflito existe aqui para dar feedback rápido ao usuário, mas
 * a garantia real de integridade é do PostgreSQL (constraint de exclusão por
 * intervalo). Ver `docs/DATABASE.md`.
 */
import { isDemoMode } from '@/services/appConfig'
import { demoStore } from '@/services/demo/demoStore'
import { getSupabase } from '@/services/supabaseClient'
import type { CourtBlock, Reservation, ReservationView, Sport } from '@/types'

export interface CreateReservationInput {
  condominiumId: string
  courtId: string
  userId: string
  sport: Sport
  startAt: string
  endAt: string
}

export const reservationsService = {
  async listReservationViews(condominiumId: string, courtId?: string): Promise<ReservationView[]> {
    if (isDemoMode) {
      const views = demoStore.listReservationViews()
      return courtId ? views.filter((item) => item.court_id === courtId) : views
    }

    let query = getSupabase()
      .from('reservations')
      .select('*, court:courts(*), resident:profiles!reservations_user_id_fkey(id, full_name, email, unit)')
      .eq('condominium_id', condominiumId)
      .order('start_at', { ascending: true })

    if (courtId) query = query.eq('court_id', courtId)

    const { data, error } = await query
    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as ReservationView[]
  },

  async listReservationsByUser(userId: string): Promise<ReservationView[]> {
    if (isDemoMode) {
      return demoStore.listReservationViews().filter((item) => item.user_id === userId)
    }

    const { data, error } = await getSupabase()
      .from('reservations')
      .select('*, court:courts(*), resident:profiles!reservations_user_id_fkey(id, full_name, email, unit)')
      .eq('user_id', userId)
      .order('start_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as ReservationView[]
  },

  async createReservation(input: CreateReservationInput): Promise<Reservation> {
    if (isDemoMode) {
      return demoStore.createReservation({
        courtId: input.courtId,
        userId: input.userId,
        sport: input.sport,
        startAt: input.startAt,
        endAt: input.endAt,
      })
    }

    // O `user_id` é imposto pelo RLS (`auth.uid()`), não pelo cliente.
    const { data, error } = await getSupabase()
      .from('reservations')
      .insert({
        condominium_id: input.condominiumId,
        court_id: input.courtId,
        user_id: input.userId,
        sport: input.sport,
        start_at: input.startAt,
        end_at: input.endAt,
        status: 'confirmed',
      })
      .select()
      .single<Reservation>()

    if (error) {
      // 23P01 = exclusion_violation (horário já ocupado)
      if (error.code === '23P01') {
        throw new Error('Este horário acabou de ser reservado por outro morador.')
      }
      throw new Error(error.message)
    }
    return data
  },

  async cancelReservation(reservationId: string): Promise<void> {
    if (isDemoMode) {
      demoStore.cancelReservation(reservationId)
      return
    }

    const { error } = await getSupabase()
      .from('reservations')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', reservationId)

    if (error) throw new Error(error.message)
  },

  async listBlocks(condominiumId: string): Promise<CourtBlock[]> {
    if (isDemoMode) return demoStore.listBlocks()

    const { data, error } = await getSupabase()
      .from('court_blocks')
      .select('*')
      .eq('condominium_id', condominiumId)
      .order('start_at', { ascending: true })

    if (error) throw new Error(error.message)
    return (data ?? []) as CourtBlock[]
  },

  async createBlock(input: {
    condominiumId: string
    courtId: string
    startAt: string
    endAt: string
    reason: string | null
    createdBy: string
  }): Promise<CourtBlock> {
    if (isDemoMode) {
      return demoStore.createBlock({
        courtId: input.courtId,
        startAt: input.startAt,
        endAt: input.endAt,
        reason: input.reason,
        createdBy: input.createdBy,
      })
    }

    const { data, error } = await getSupabase()
      .from('court_blocks')
      .insert({
        condominium_id: input.condominiumId,
        court_id: input.courtId,
        start_at: input.startAt,
        end_at: input.endAt,
        reason: input.reason,
        created_by: input.createdBy,
      })
      .select()
      .single<CourtBlock>()

    if (error) throw new Error(error.message)
    return data
  },
}
