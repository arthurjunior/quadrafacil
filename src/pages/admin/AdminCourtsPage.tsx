import { Clock, MapPin, Pencil, Trophy } from 'lucide-react'

import { COURT_CATEGORY_ICONS, COURT_CATEGORY_TONES } from '@/components/courts/courtVisuals'
import { Alert, Button, Card, CardContent, CardHeader, CardTitle, CourtStatusBadge, LoadingBlock, PageHeader } from '@/components/ui'
import { useCondominium } from '@/hooks/useCondominium'
import { cn } from '@/utils/cn'
import { COURT_CATEGORY_LABELS, SPORT_LABELS } from '@/utils/constants'

export function AdminCourtsPage() {
  const { courts, rules, loading } = useCondominium()

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administração"
        title="Quadras"
        description="Consulte o cadastro das quadras, as modalidades permitidas e o status de operação."
      />

      <Alert variant="warning" title="Configurações provisórias de demonstração">
        Horários de funcionamento e duração das reservas são parâmetros fictícios e podem ser
        ajustados na tela de Configurações.
      </Alert>

      {loading ? (
        <LoadingBlock label="Carregando quadras..." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {courts.map((court) => {
            const Icon = COURT_CATEGORY_ICONS[court.category]
            return (
              <Card key={court.id}>
                <CardHeader>
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        'flex size-11 shrink-0 items-center justify-center rounded-control',
                        COURT_CATEGORY_TONES[court.category],
                      )}
                    >
                      <Icon className="size-5.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <CardTitle className="truncate">{court.name}</CardTitle>
                      <p className="text-xs font-semibold text-navy-500">
                        {COURT_CATEGORY_LABELS[court.category]}
                      </p>
                    </div>
                  </div>
                  <CourtStatusBadge status={court.status} />
                </CardHeader>

                <CardContent className="space-y-3">
                  {court.description ? (
                    <p className="text-sm text-navy-500">{court.description}</p>
                  ) : null}

                  <ul className="flex flex-wrap gap-1.5">
                    {court.supported_sports.map((sport) => (
                      <li
                        key={sport}
                        className="rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-600"
                      >
                        {SPORT_LABELS[sport]}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-4 border-t border-line pt-3 text-xs text-navy-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5" aria-hidden="true" />
                      {rules.opening_time} às {rules.closing_time}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      Reservas de {rules.slot_duration_minutes} min
                    </span>
                  </div>

                  <Button variant="secondary" size="sm" disabled icon={<Pencil className="size-4" aria-hidden="true" />}>
                    Editar quadra
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <Alert variant="info" title="Edição de quadras na próxima etapa">
        O cadastro e a edição de quadras, incluindo alteração de status, serão habilitados na{' '}
        <strong>ETAPA 6</strong>.
      </Alert>

      <p className="inline-flex items-center gap-2 text-xs text-navy-400">
        <Trophy className="size-3.5" aria-hidden="true" />
        {courts.length} quadra(s) cadastrada(s) neste condomínio.
      </p>
    </div>
  )
}
