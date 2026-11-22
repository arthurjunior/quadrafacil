import { CircleDot, Sun, Trophy } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import type { CourtCategory } from '@/types'

export const COURT_CATEGORY_ICONS: Record<CourtCategory, LucideIcon> = {
  tennis: CircleDot,
  multi_sport: Trophy,
  sand: Sun,
}

/** Cores suaves por categoria, usadas no selo do card da quadra. */
export const COURT_CATEGORY_TONES: Record<CourtCategory, string> = {
  tennis: 'bg-navy-50 text-navy-700',
  multi_sport: 'bg-accent-50 text-accent-700',
  sand: 'bg-amber-50 text-amber-700',
}
