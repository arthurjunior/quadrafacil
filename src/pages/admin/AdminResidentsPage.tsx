import { Search, Users } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Alert, Badge, Card, EmptyState, LoadingBlock, PageHeader } from '@/components/ui'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useCondominium } from '@/hooks/useCondominium'
import { profilesService } from '@/services/profiles.service'
import { ROLE_LABELS } from '@/utils/constants'

export function AdminResidentsPage() {
  const { condominium } = useCondominium()
  const [term, setTerm] = useState('')

  const { data, loading } = useAsyncData(
    () => profilesService.listProfiles(condominium?.id ?? ''),
    [condominium?.id],
  )

  const filtered = useMemo(() => {
    const normalized = term.trim().toLowerCase()
    if (!normalized) return data ?? []
    return (data ?? []).filter(
      (profile) =>
        profile.full_name.toLowerCase().includes(normalized) ||
        profile.email.toLowerCase().includes(normalized) ||
        (profile.unit ?? '').toLowerCase().includes(normalized),
    )
  }, [data, term])

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administração"
        title="Moradores"
        description="Consulte os moradores cadastrados e seus dados de contato."
      />

      <div className="relative sm:max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-navy-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Buscar por nome, e-mail ou unidade"
          aria-label="Buscar morador"
          className="h-11 w-full rounded-control border border-line bg-white pr-3 pl-10 text-sm text-navy-900 placeholder:text-navy-300 focus:border-navy-500"
        />
      </div>

      {loading ? (
        <LoadingBlock label="Carregando moradores..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum morador encontrado"
          description="Ajuste o termo da busca ou verifique se há moradores cadastrados."
        />
      ) : (
        <>
          {/* Tabela (desktop) */}
          <Card className="hidden overflow-hidden lg:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-navy-50/60 text-left text-xs font-bold tracking-wide text-navy-600 uppercase">
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">E-mail</th>
                  <th className="px-4 py-3">Unidade</th>
                  <th className="px-4 py-3">Perfil</th>
                  <th className="px-4 py-3">Situação</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((profile) => (
                  <tr key={profile.id} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-3 font-semibold text-navy-900">{profile.full_name}</td>
                    <td className="px-4 py-3 text-navy-700">{profile.email}</td>
                    <td className="px-4 py-3 text-navy-700">{profile.unit ?? '—'}</td>
                    <td className="px-4 py-3 text-navy-700">{ROLE_LABELS[profile.role]}</td>
                    <td className="px-4 py-3">
                      <Badge variant={profile.status === 'active' ? 'success' : 'neutral'}>
                        {profile.status === 'active' ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Cards (celular/tablet) */}
          <div className="space-y-3 lg:hidden">
            {filtered.map((profile) => (
              <Card key={profile.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-navy-900">{profile.full_name}</p>
                    <p className="truncate text-xs text-navy-500">{profile.email}</p>
                    <p className="mt-1 text-xs text-navy-400">{profile.unit ?? 'Unidade não informada'}</p>
                  </div>
                  <Badge variant={profile.role === 'admin' ? 'info' : 'neutral'}>
                    {ROLE_LABELS[profile.role]}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <Alert variant="info" title="Gestão de acessos na próxima etapa">
        Cadastrar novos moradores, convidar usuários e ativar/desativar acessos serão habilitados na{' '}
        <strong>ETAPA 6</strong>, sempre com validação no banco de dados.
      </Alert>

      <p className="text-xs text-navy-400">{filtered.length} registro(s) exibido(s).</p>
    </div>
  )
}
