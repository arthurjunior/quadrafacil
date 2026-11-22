import { Clock, Landmark, ShieldCheck, UserRound } from 'lucide-react'

import { Alert, Card, CardContent, CardHeader, CardTitle, PageHeader } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { useCondominium } from '@/hooks/useCondominium'
import { DEMO_SETTINGS_NOTICE, ROLE_LABELS, WEEKDAY_LABELS } from '@/utils/constants'

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line py-3 last:border-b-0">
      <span className="text-sm text-navy-500">{label}</span>
      <span className="text-right text-sm font-semibold text-navy-900">{value}</span>
    </div>
  )
}

export function ProfilePage() {
  const { user, demoMode } = useAuth()
  const { condominium, rules } = useCondominium()

  if (!user) return null

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Conta"
        title="Meu perfil"
        description="Dados do seu acesso e das regras de reserva do condomínio."
      />

      {demoMode ? <Alert variant="warning">{DEMO_SETTINGS_NOTICE}</Alert> : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Dados do morador</CardTitle>
            <span className="flex size-9 items-center justify-center rounded-control bg-navy-50 text-navy-700">
              <UserRound className="size-4.5" aria-hidden="true" />
            </span>
          </CardHeader>
          <CardContent>
            <InfoRow label="Nome" value={user.fullName} />
            <InfoRow label="E-mail" value={user.email} />
            <InfoRow label="Unidade" value={user.unit ?? 'Não informada'} />
            <InfoRow label="Tipo de acesso" value={ROLE_LABELS[user.role]} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Condomínio</CardTitle>
            <span className="flex size-9 items-center justify-center rounded-control bg-navy-50 text-navy-700">
              <Landmark className="size-4.5" aria-hidden="true" />
            </span>
          </CardHeader>
          <CardContent>
            <InfoRow label="Nome" value={condominium?.name ?? '—'} />
            <InfoRow label="Identificador (slug)" value={condominium?.slug ?? '—'} />
            <InfoRow label="Fuso horário" value="America/Manaus (UTC-4)" />
            <InfoRow label="Status" value="Ativo" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Regras de reserva em vigor</CardTitle>
          <span className="flex size-9 items-center justify-center rounded-control bg-accent-50 text-accent-700">
            <Clock className="size-4.5" aria-hidden="true" />
          </span>
        </CardHeader>
        <CardContent className="grid gap-x-8 sm:grid-cols-2">
          <InfoRow label="Duração de cada reserva" value={`${rules.slot_duration_minutes} minutos`} />
          <InfoRow
            label="Limite de reservas ativas"
            value={`${rules.max_active_reservations_per_user} por morador`}
          />
          <InfoRow label="Antecedência máxima" value={`${rules.max_advance_days} dias`} />
          <InfoRow label="Antecedência mínima p/ cancelar" value={`${rules.min_cancel_hours} horas`} />
          <InfoRow label="Funcionamento" value={`${rules.opening_time} às ${rules.closing_time}`} />
          <InfoRow
            label="Dias disponíveis"
            value={rules.available_weekdays.map((day) => WEEKDAY_LABELS[day]).join(', ')}
          />
        </CardContent>
      </Card>

      <Alert variant="info" title="Alteração de senha">
        A troca de senha será habilitada junto com o Supabase Auth na <strong>ETAPA 2</strong>. Nesta
        versão de demonstração não há cadastro público nem alteração de credenciais.
      </Alert>

      <p className="inline-flex items-center gap-2 text-xs text-navy-400">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        Seus dados são visíveis apenas para você e para a administração do condomínio.
      </p>
    </div>
  )
}
