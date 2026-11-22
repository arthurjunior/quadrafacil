import { House } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Logo } from '@/components/brand'
import { Button } from '@/components/ui'
import { ROUTES } from '@/utils/constants'

export function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 py-12 text-center">
      <Logo size="lg" showWordmark={false} />

      <div className="space-y-2">
        <p className="text-sm font-bold tracking-widest text-accent-600 uppercase">Erro 404</p>
        <h1 className="text-2xl font-extrabold text-navy-900">Página não encontrada</h1>
        <p className="mx-auto max-w-md text-sm text-navy-500">
          O endereço acessado não existe ou foi movido. Verifique o link ou volte para o início da
          plataforma.
        </p>
      </div>

      <Link to={ROUTES.resident.root}>
        <Button icon={<House className="size-4" aria-hidden="true" />}>Voltar ao início</Button>
      </Link>
    </div>
  )
}
