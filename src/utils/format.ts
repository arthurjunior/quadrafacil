import { formatInTimeZone } from 'date-fns-tz'
import { ptBR } from 'date-fns/locale'

import { LOCALE, TIMEZONE } from '@/utils/constants'

/** Converte a string ISO do banco em `Date`. */
export function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value)
}

/** Data curta: 23/11/2026 */
export function formatDate(value: string | Date): string {
  return formatInTimeZone(toDate(value), TIMEZONE, 'dd/MM/yyyy')
}

/** Data por extenso: segunda-feira, 23 de novembro */
export function formatDateLong(value: string | Date): string {
  return formatInTimeZone(toDate(value), TIMEZONE, "EEEE, d 'de' MMMM", { locale: ptBR })
}

/** Data e hora curtas: 23/11/2026 14:00 */
export function formatDateTime(value: string | Date): string {
  return formatInTimeZone(toDate(value), TIMEZONE, 'dd/MM/yyyy HH:mm')
}

/** Hora: 14:00 */
export function formatTime(value: string | Date): string {
  return formatInTimeZone(toDate(value), TIMEZONE, 'HH:mm')
}

/** Intervalo legível: 23/11/2026 · 14:00 às 15:00 */
export function formatTimeRange(startAt: string | Date, endAt: string | Date): string {
  return `${formatDate(startAt)} · ${formatTime(startAt)} às ${formatTime(endAt)}`
}

/** Identificador estável de um dia no timezone de operação: 2026-11-23 */
export function toDateKey(value: string | Date): string {
  return formatInTimeZone(toDate(value), TIMEZONE, 'yyyy-MM-dd')
}

/** Nome curto do dia da semana: seg */
export function formatWeekdayShort(value: string | Date): string {
  return formatInTimeZone(toDate(value), TIMEZONE, 'EEE', { locale: ptBR })
}

/** Primeiro nome, usado em saudações. */
export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName
}

/** Saudação de acordo com o horário local do condomínio. */
export function greetingForNow(now: Date = new Date()): string {
  const hour = Number(formatInTimeZone(now, TIMEZONE, 'H'))
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

/** Formata um valor monetário/número com o locale pt-BR. */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat(LOCALE).format(value)
}
