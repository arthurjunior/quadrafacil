import {
  Ban,
  ClipboardList,
  House,
  LayoutDashboard,
  Settings,
  Trophy,
  UserRound,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { ROUTES } from '@/utils/constants'

export interface NavItem {
  label: string
  /** Rótulo curto usado na barra inferior do celular. */
  shortLabel: string
  to: string
  icon: LucideIcon
  /** Marca o item como ativo apenas em correspondência exata. */
  end?: boolean
}

export const RESIDENT_NAV: NavItem[] = [
  { label: 'Início', shortLabel: 'Início', to: ROUTES.resident.root, icon: House, end: true },
  { label: 'Quadras', shortLabel: 'Quadras', to: ROUTES.resident.courts, icon: Trophy },
  {
    label: 'Minhas reservas',
    shortLabel: 'Reservas',
    to: ROUTES.resident.reservations,
    icon: ClipboardList,
  },
  { label: 'Meu perfil', shortLabel: 'Perfil', to: ROUTES.resident.profile, icon: UserRound },
]

export const ADMIN_NAV: NavItem[] = [
  {
    label: 'Visão geral',
    shortLabel: 'Visão',
    to: ROUTES.admin.root,
    icon: LayoutDashboard,
    end: true,
  },
  { label: 'Reservas', shortLabel: 'Reservas', to: ROUTES.admin.reservations, icon: ClipboardList },
  { label: 'Quadras', shortLabel: 'Quadras', to: ROUTES.admin.courts, icon: Trophy },
  { label: 'Moradores', shortLabel: 'Moradores', to: ROUTES.admin.residents, icon: Users },
  { label: 'Bloqueios', shortLabel: 'Bloqueios', to: ROUTES.admin.blocks, icon: Ban },
  { label: 'Configurações', shortLabel: 'Ajustes', to: ROUTES.admin.settings, icon: Settings },
]
