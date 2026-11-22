import { Settings } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Alert, Button, Card, CardContent, CardHeader, CardTitle, Input, LoadingBlock, PageHeader } from '@/components/ui'
import { useCondominium } from '@/hooks/useCondominium'
import type { CondominiumRules } from '@/types'
import { DEMO_SETTINGS_NOTICE, WEEKDAY_LABELS } from '@/utils/constants'

export function AdminSettingsPage() {
  const { rules, loading } = useCondominium()
  const [draft, setDraft] = useState<CondominiumRules>(rules)

  useEffect(() => {
    setDraft(rules)
  }, [rules])

  if (loading) return <LoadingBlock label="Carregando configurações..." />

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administração"
        title="Configurações"
        description="Parâmetros operacionais usados pelas regras de reserva do condomínio."
      />

      <Alert variant="warning" title="Valores provisórios de demonstração">
        {DEMO_SETTINGS_NOTICE}
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Regras de reserva</CardTitle>
          <span className="flex size-9 items-center justify-center rounded-control bg-navy-50 text-navy-700">
            <Settings className="size-4.5" aria-hidden="true" />
          </span>
        </CardHeader>

        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Duração da reserva (minutos)"
            type="number"
            value={draft.slot_duration_minutes}
            disabled
            readOnly
          />
          <Input
            label="Limite de reservas ativas por morador"
            type="number"
            value={draft.max_active_reservations_per_user}
            disabled
            readOnly
          />
          <Input
            label="Antecedência máxima para agendar (dias)"
            type="number"
            value={draft.max_advance_days}
            disabled
            readOnly
          />
          <Input
            label="Antecedência mínima para cancelar (horas)"
            type="number"
            value={draft.min_cancel_hours}
            disabled
            readOnly
          />
          <Input label="Abertura" type="time" value={draft.opening_time} disabled readOnly />
          <Input label="Fechamento" type="time" value={draft.closing_time} disabled readOnly />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dias disponíveis para reserva</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-wrap gap-2">
            {WEEKDAY_LABELS.map((label, index) => {
              const enabled = draft.available_weekdays.includes(index)
              return (
                <li
                  key={label}
                  className={
                    enabled
                      ? 'rounded-full bg-accent-50 px-3 py-1.5 text-xs font-semibold text-accent-700 ring-1 ring-accent-200 ring-inset'
                      : 'rounded-full bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy-400 ring-1 ring-navy-200 ring-inset'
                  }
                >
                  {label}
                </li>
              )
            })}
          </ul>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button disabled>Salvar configurações</Button>
        <p className="text-xs text-navy-400">
          Edição disponível após a integração com o Supabase (ETAPA 2) e o painel administrativo
          completo (ETAPA 6).
        </p>
      </div>
    </div>
  )
}
