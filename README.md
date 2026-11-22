# QuadraFácil

Plataforma web de reserva de quadras esportivas para condomínios.

**Produto:** QuadraFácil — _Uma solução DataShield_
**Empresa responsável:** DataShield Serviços de TI
**Ambiente de demonstração:** Residencial Marina Rio Belo

> **Status:** ETAPA 1 concluída — fundação do projeto (estrutura, identidade visual,
> navegação, camada de serviços e documentação). O backend ainda não está conectado:
> a aplicação roda em **modo demonstração** com dados fictícios em memória.

---

## Índice

- [Visão geral](#visão-geral)
- [Stack](#stack)
- [Requisitos](#requisitos)
- [Como executar localmente](#como-executar-localmente)
- [Acessos de demonstração](#acessos-de-demonstração)
- [Scripts disponíveis](#scripts-disponíveis)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Modo demonstração](#modo-demonstração)
- [Documentação adicional](#documentação-adicional)
- [Roadmap](#roadmap)

---

## Visão geral

O QuadraFácil permite que moradores de um condomínio consultem a disponibilidade
das quadras esportivas e realizem reservas por horário. Administradores gerenciam
quadras, moradores, bloqueios de horário e as regras de funcionamento.

Princípios do projeto:

- **Uma única aplicação** para celular, tablet e desktop (mobile-first).
- **Validação no banco de dados**, não apenas na interface, inclusive para impedir
  reservas simultâneas no mesmo horário.
- **Isolamento por condomínio** em todas as consultas.
- **Segurança por RLS** no PostgreSQL (Row Level Security).

---

## Stack

| Camada        | Tecnologia                                                       |
| ------------- | ---------------------------------------------------------------- |
| Frontend      | React 19 + TypeScript                                            |
| Build         | Vite 8                                                           |
| Estilo        | Tailwind CSS v4 (`@theme` em CSS)                                |
| Ícones        | lucide-react                                                     |
| Rotas         | react-router-dom 7                                               |
| Datas         | date-fns + date-fns-tz (`America/Manaus`)                        |
| Backend       | Supabase (PostgreSQL + Supabase Auth) — _Etapa 2_                |
| PWA           | vite-plugin-pwa                                                  |
| Publicação    | Vercel (preparado)                                               |

---

## Requisitos

- **Node.js** 20 ou superior (recomendado 22+)
- **npm** 10 ou superior

---

## Como executar localmente

```bash
# 1. Instalar as dependências
npm install

# 2. Criar o arquivo de ambiente
#    Copie o exemplo e (opcionalmente) preencha as credenciais do Supabase.
#    Sem credenciais, o modo demonstração é ativado automaticamente.
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env

# 3. Subir o servidor de desenvolvimento
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

Outros comandos úteis:

```bash
npm run build     # verificação de tipos + build de produção
npm run preview   # serve o build de produção localmente (porta 4173)
npm run lint      # análise estática com oxlint
```

---

## Acessos de demonstração

Com o modo demonstração ativo, use as contas fictícias abaixo:

| Perfil         | E-mail               | Senha      |
| -------------- | -------------------- | ---------- |
| Morador        | `morador@demo.local` | `demo1234` |
| Administrador  | `admin@demo.local`   | `demo1234` |

> Estas credenciais existem **apenas** no modo demonstração e não representam
> pessoas reais. Elas são desativadas quando o Supabase está configurado.

---

## Scripts disponíveis

| Script            | Descrição                                              |
| ----------------- | ------------------------------------------------------ |
| `npm run dev`     | Servidor de desenvolvimento com HMR (porta 5173).      |
| `npm run build`   | `tsc -b` + build de produção em `dist/`.               |
| `npm run preview` | Pré-visualização local do build (porta 4173).          |
| `npm run lint`    | Análise estática com oxlint.                           |

---

## Variáveis de ambiente

Todas as variáveis usadas no frontend têm o prefixo `VITE_`. Veja [.env.example](.env.example).

| Variável                       | Descrição                                                        |
| ------------------------------ | ---------------------------------------------------------------- |
| `VITE_SUPABASE_URL`            | URL do projeto Supabase (chave pública).                         |
| `VITE_SUPABASE_ANON_KEY`       | Chave `anon` pública. O acesso é limitado por RLS.               |
| `VITE_DEMO_CONDOMINIUM_SLUG`   | Slug do condomínio exibido (padrão `residencial-marina-rio-belo`).|
| `VITE_ENABLE_DEMO_MODE`        | `true` força dados fictícios; `false` desliga o modo demo.       |

> **A chave `SUPABASE_SERVICE_ROLE_KEY` nunca deve ser colocada no frontend.**
> Ela ignora o RLS e pertence somente a ambientes de servidor.

---

## Estrutura do projeto

```text
quadrafacil/
├─ public/                     # Arquivos estáticos (favicon, ícones PWA)
│  └─ icons/                   # Ícones 192/512 e maskable
├─ src/
│  ├─ components/              # Componentes reutilizáveis
│  │  ├─ brand/                # Marca QuadraFácil e assinatura DataShield
│  │  ├─ common/               # Guards de rota
│  │  ├─ courts/               # Cartão e visuais de quadra
│  │  ├─ layout/               # Sidebar, TopBar, navegação inferior
│  │  ├─ reservations/         # Cartão de reserva
│  │  └─ ui/                   # Design system (Button, Card, Badge, ...)
│  ├─ contexts/                # Auth e Condomínio (estado global)
│  ├─ hooks/                   # Hooks reutilizáveis
│  ├─ layouts/                 # AppLayout (logado) e PublicLayout
│  ├─ pages/                   # Telas (resident/ e admin/)
│  ├─ services/                # Acesso a dados (Supabase ou demo)
│  │  └─ demo/                 # Store em memória do modo demonstração
│  ├─ styles/                  # Tokens de design e estilos globais
│  ├─ types/                   # Tipos do domínio
│  └─ utils/                   # Constantes, formatação e utilitários
├─ supabase/
│  └─ migrations/              # Migrations SQL versionadas (Etapa 2)
├─ docs/                       # Documentação técnica
├─ .env.example
├─ index.html
└─ vite.config.ts
```

---

## Modo demonstração

O QuadraFácil funciona em dois modos, decididos automaticamente em
[appConfig.ts](src/services/appConfig.ts):

- **`supabase`** — conectado ao backend real (quando as credenciais estão preenchidas).
- **`demo`** — dados fictícios em memória, sem backend. A interface continua
  totalmente navegável, permitindo apresentar o produto.

A camada de serviços (`src/services/`) alterna entre os dois modos sem alterar as
páginas. **O modo demonstração nunca deve ser habilitado em produção.**

---

## Documentação adicional

| Documento                                | Conteúdo                                        |
| ---------------------------------------- | ----------------------------------------------- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Arquitetura, decisões técnicas e design system. |
| [docs/DATABASE.md](docs/DATABASE.md)     | Modelo de dados, tipos e integridade.           |
| [docs/SECURITY.md](docs/SECURITY.md)     | RLS, autenticação e políticas de acesso.        |
| [docs/ROADMAP.md](docs/ROADMAP.md)       | Etapas de desenvolvimento e escopo futuro.      |

---

## Roadmap

A implementação está organizada em 8 etapas. Consulte [docs/ROADMAP.md](docs/ROADMAP.md).

- ✅ **Etapa 1** — Fundação do projeto (atual)
- ⏳ **Etapa 2** — Supabase, banco de dados, migrations e autenticação
- ⏳ **Etapa 3** — Cadastro e visualização das cinco quadras
- ⏳ **Etapa 4** — Calendário, disponibilidade e reservas
- ⏳ **Etapa 5** — Painel do morador
- ⏳ **Etapa 6** — Painel administrativo e bloqueios
- ⏳ **Etapa 7** — Segurança, testes e responsividade
- ⏳ **Etapa 8** — Publicação e PWA

---

<p align="center">
  <strong>QuadraFácil</strong> — Uma solução DataShield<br />
  DataShield Serviços de TI
</p>
