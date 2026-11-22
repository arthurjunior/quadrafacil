import { CircleCheck, Landmark, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { defaultRouteFor } from '@/components/common/guards'
import { DataShieldSignature, Logo } from '@/components/brand'
import { DemoBadge } from '@/components/layout/DemoBadge'
import { Alert, Button, Card, CardContent, Input } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { useCondominium } from '@/hooks/useCondominium'
import { DEMO_ACCOUNTS } from '@/services/demo/demoStore'
import { APP_TAGLINE, COMPANY_NAME, DEMO_CONDOMINIUM } from '@/utils/constants'

const HIGHLIGHTS = [
  'Consulte horários livres em tempo real',
  'Reserve quadras de tênis, areia e poliesportiva',
  'Cancele suas reservas quando precisar',
]

export function LoginPage() {
  const { signIn, demoMode } = useAuth()
  const { condominium } = useCondominium()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const condominiumName = condominium?.name ?? DEMO_CONDOMINIUM.name
  const redirectTo = (location.state as { from?: string } | null)?.from

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const session = await signIn(email, password)
      navigate(redirectTo ?? defaultRouteFor(session.role), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  function fillDemoAccount(accountEmail: string, accountPassword: string) {
    setEmail(accountEmail)
    setPassword(accountPassword)
    setError(null)
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      {/* Painel de marca */}
      <section className="relative flex flex-col justify-between gap-10 bg-navy-900 px-6 py-8 text-white lg:px-12 lg:py-12">
        <div className="flex items-center justify-between gap-4">
          <Logo variant="light" size="lg" showWordmark={false} />
          <span className="text-sm font-semibold text-navy-200 lg:hidden">QuadraFácil</span>
        </div>

        <div className="max-w-lg">
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white lg:text-4xl">
            Quadra<span className="text-accent-400">Fácil</span>
          </h1>
          <p className="mt-3 text-base text-navy-200 lg:text-lg">{APP_TAGLINE}</p>

          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-navy-100 lg:text-base">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-accent-400" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-control bg-navy-800/70 px-3 py-2 text-sm font-semibold text-navy-100">
            <Landmark className="size-4 shrink-0 text-accent-400" aria-hidden="true" />
            {condominiumName}
          </div>
          <DataShieldSignature variant="onDark" className="block" />
        </div>
      </section>

      {/* Formulário */}
      <section className="flex items-center justify-center px-4 py-10 lg:px-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between gap-3">
            <Logo size="md" subtitle={condominiumName} />
            {demoMode ? <DemoBadge className="hidden sm:inline-flex" /> : null}
          </div>

          <Card>
            <CardContent className="pt-5">
              <h2 className="text-lg font-bold text-navy-900">Acessar a plataforma</h2>
              <p className="mt-1 text-sm text-navy-500">
                Use o e-mail cadastrado pela administração do condomínio.
              </p>

              <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
                <Input
                  label="E-mail"
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  placeholder="seuemail@exemplo.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />

                <Input
                  label="Senha"
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />

                {error ? <Alert variant="danger">{error}</Alert> : null}

                <Button type="submit" fullWidth size="lg" loading={submitting}>
                  Entrar
                </Button>
              </form>

              {demoMode ? (
                <div className="mt-6 rounded-control border border-dashed border-amber-200 bg-amber-50/60 p-3">
                  <p className="text-xs font-semibold text-amber-800">
                    Acesso de demonstração (dados fictícios)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {DEMO_ACCOUNTS.map((account) => (
                      <Button
                        key={account.email}
                        variant="secondary"
                        size="sm"
                        onClick={() => fillDemoAccount(account.email, account.password)}
                      >
                        {account.label}
                      </Button>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-amber-700">
                    As contas acima existem apenas neste ambiente de apresentação e serão removidas
                    quando o Supabase for conectado.
                  </p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <div className="mt-6 space-y-1.5 text-center">
            <p className="inline-flex items-center gap-1.5 text-xs text-navy-400">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Acesso protegido e dados isolados por condomínio
            </p>
            <p className="text-xs text-navy-300">
              {COMPANY_NAME} · não há cadastro público nesta versão
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
