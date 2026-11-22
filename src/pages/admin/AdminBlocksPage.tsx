import { Ban, Plus } from 'lucide-react'

import { Alert, Button, Card, EmptyState, LoadingBlock, PageHeader } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useCondominium } from '@/hooks/useCondominium'
import { reservationsService } from '@/services/reservations.service'
import { formatDateTime, formatTime, formatDate } from '@/utils/format'

export function AdminBlocksPage() {
  const { courts, condominium } = useCondominium()

  const { data, loading } = useAsyncData(
    () => reservationsService.listBlocks(condominium?.id ?? ''),
    [condominium?.id],
  )

  const blocks = data ?? []

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administração"
        title="Bloqueios de horário"
        description="Intervalos indisponíveis para reserva, como manutenção, eventos internos ou uso da administração."
        actions={
          <Button variant="secondary" disabled icon={<Plus className="size-4" aria-hidden="true" />}>
            Novo bloqueio
          </Button>
        }
      />

      {loading ? (
        <LoadingBlock label="Carregando bloqueios..." />
      ) : blocks.length === 0 ? (
        <EmptyState
          icon={Ban}
          title="Nenhum horário bloqueado"
          description="Quando a administração bloquear um intervalo, ele aparecerá aqui e ficará indisponível para os moradores."
        />
      ) : (
        <div className="space-y-3">
          {blocks.map((block) => {
            const court = courts.find((item) => item.id === block.court_id)
            return (
              <Card key={block.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex size-9 items-center justify-center rounded-control bg-amber-50 text-amber-700">
                        <Ban className="size-4.5" aria-hidden="true" />
                      </span>
                      <p className="text-sm font-bold text-navy-900">{court?.name ?? 'Quadra removida'}</p>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-navy-700">
                      {formatDate(block.start_at)} · {formatTime(block.start_at)} às {formatTime(block.end_at)}
                    </p>
                    {block.reason ? (
                      <p className="mt-1 text-xs text-navy-500">Motivo: {block.reason}</p>
                    ) : null}
                    <p className="mt-1 text-xs text-navy-400">Criado em {formatDateTime(block.created_at)}</p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Alert variant="warning" title="Bloqueio e cancelamento administrativo na ETAPA 6">
        A criação de bloqueios, o cancelamento administrativo de reservas e o registro de auditoria
        de quem executou cada ação serão habilitados na próxima fase, com validação no PostgreSQL para
        impedir sobreposição.
      </Alert>
    </div>
  )
}
