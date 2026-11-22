import { Search, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { CourtCard } from '@/components/courts/CourtCard'
import { Button, EmptyState, LoadingBlock, PageHeader } from '@/components/ui'
import { useCondominium } from '@/hooks/useCondominium'
import type { CourtCategory } from '@/types'
import { cn } from '@/utils/cn'
import { COURT_CATEGORY_LABELS, ROUTES } from '@/utils/constants'

const FILTERS: Array<{ value: CourtCategory | 'all'; label: string }> = [
  { value: 'all', label: 'Todas' },
  { value: 'tennis', label: COURT_CATEGORY_LABELS.tennis },
  { value: 'multi_sport', label: COURT_CATEGORY_LABELS.multi_sport },
  { value: 'sand', label: COURT_CATEGORY_LABELS.sand },
]

export function CourtsPage() {
  const { courts, loading } = useCondominium()
  const [filter, setFilter] = useState<CourtCategory | 'all'>('all')
  const [term, setTerm] = useState('')

  const filtered = useMemo(() => {
    const normalized = term.trim().toLowerCase()
    return courts.filter((court) => {
      const matchesCategory = filter === 'all' || court.category === filter
      const matchesTerm = !normalized || court.name.toLowerCase().includes(normalized)
      return matchesCategory && matchesTerm
    })
  }, [courts, filter, term])

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Reservas"
        title="Quadras"
        description="Consulte as quadras do condomínio e verifique os horários disponíveis."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors',
                filter === item.value
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-line bg-white text-navy-600 hover:bg-navy-50',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-navy-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Buscar quadra"
            aria-label="Buscar quadra pelo nome"
            className="h-11 w-full rounded-control border border-line bg-white pr-3 pl-10 text-sm text-navy-900 placeholder:text-navy-300 focus:border-navy-500"
          />
        </div>
      </div>

      {loading ? (
        <LoadingBlock label="Carregando quadras..." />
      ) : filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((court) => (
            <CourtCard key={court.id} court={court} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Trophy}
          title="Nenhuma quadra encontrada"
          description="Tente outro filtro ou ajuste o termo da busca."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setFilter('all')
                setTerm('')
              }}
            >
              Limpar filtros
            </Button>
          }
        />
      )}

      <p className="text-sm text-navy-400">
        Precisa cancelar uma reserva?{' '}
        <Link to={ROUTES.resident.reservations} className="font-semibold text-accent-600">
          Acesse Minhas reservas
        </Link>
        .
      </p>
    </div>
  )
}
