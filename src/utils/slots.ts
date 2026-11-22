import { addDays, isBefore, parseISO } from 'date-fns'
import { formatInTimeZone } from 'date-fns-tz'

import type { CondominiumRules, CourtBlock, Reservation, TimeSlotState } from '@/types'
import { TIMEZONE } from '@/utils/constants'

/** Offset fixo de Manaus (UTC-4, sem horário de verão). */
const MANAUS_UTC_OFFSET = '-04:00'

export interface TimeSlot {
  /** Início do intervalo em ISO (com offset de Manaus). */
  start: string
  end: string
  /** Rótulo do horário para exibição, ex.: "18:00". */
  label: string
  state: TimeSlotState
}

/** Monta um ISO com offset de Manaus a partir da data e hora locais. */
export function manausDateTime(dateKey: string, time: string): string {
  return `${dateKey}T${time}:00${MANAUS_UTC_OFFSET}`
}

/** `dateKey` (yyyy-MM-dd) do dia atual no fuso de Manaus. */
export function todayKey(): string {
  return formatInTimeZone(new Date(), TIMEZONE, 'yyyy-MM-dd')
}

/** Converte `dateKey` em `Date` ao meio-dia de Manaus (evita deslocamento de dia). */
export function dateKeyToDate(dateKey: string): Date {
  return new Date(`${dateKey}T12:00:00${MANAUS_UTC_OFFSET}`)
}

/** Lista de dias (dateKey) a partir de hoje, respeitando a antecedência máxima. */
export function buildDateRange(maxAdvanceDays: number): string[] {
  const today = new Date()
  return Array.from({ length: maxAdvanceDays + 1 }, (_, index) =>
    formatInTimeZone(addDays(today, index), TIMEZONE, 'yyyy-MM-dd'),
  )
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return (hours ?? 0) * 60 + (minutes ?? 0)
}

function fromMinutes(total: number): string {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

/**
 * Gera os intervalos de horário de um dia e classifica cada um como
 * disponível, reservado, bloqueado ou encerrado.
 *
 * A checagem aqui é apenas de apresentação: a garantia contra reservas
 * simultâneas é do PostgreSQL.
 */
export function buildSlots(
  rules: CondominiumRules,
  dateKey: string,
  reservations: Pick<Reservation, 'start_at' | 'end_at' | 'status'>[],
  blocks: Pick<CourtBlock, 'start_at' | 'end_at'>[],
): TimeSlot[] {
  const duration = Math.max(15, rules.slot_duration_minutes)
  const opening = toMinutes(rules.opening_time)
  const closing = toMinutes(rules.closing_time)
  const now = new Date()

  const activeReservations = reservations.filter((item) => item.status === 'confirmed')

  const slots: TimeSlot[] = []
  for (let start = opening; start + duration <= closing; start += duration) {
    const startAt = manausDateTime(dateKey, fromMinutes(start))
    const endAt = manausDateTime(dateKey, fromMinutes(start + duration))

    const overlaps = (from: string, to: string) =>
      parseISO(from).getTime() < parseISO(endAt).getTime() &&
      parseISO(to).getTime() > parseISO(startAt).getTime()

    let state: TimeSlotState = 'available'
    if (isBefore(parseISO(endAt), now)) state = 'past'
    else if (blocks.some((block) => overlaps(block.start_at, block.end_at))) state = 'blocked'
    else if (activeReservations.some((item) => overlaps(item.start_at, item.end_at))) state = 'reserved'

    slots.push({ start: startAt, end: endAt, label: fromMinutes(start), state })
  }

  return slots
}
