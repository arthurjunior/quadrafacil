# Arquitetura — QuadraFácil

Documento de referência das decisões técnicas da plataforma.
Produto da **DataShield Serviços de TI** · ambiente de demonstração **Residencial Marina Rio Belo**.

---

## 1. Visão geral

O QuadraFácil é uma **aplicação web única** que atende moradores e administradores
do condomínio. Não existem "apps" separados para celular e computador: o mesmo
código, o mesmo layout e o mesmo banco de dados se adaptam ao tamanho da tela.

```text
┌──────────────────────────────────────────────────────────────┐
│                        Navegador (PWA)                       │
│                                                              │
│   React 19 + TypeScript + Tailwind CSS v4                    │
│                                                              │
│   pages ──▶ layouts ──▶ components/ui, components/layout     │
│     │                                                        │
│     ▼                                                        │
│   hooks ──▶ contexts (Auth, Condomínio) ──▶ services          │
│                                                │             │
│                                    ┌───────────┴──────────┐  │
│                                    ▼                      ▼  │
│                             Supabase Client        demoStore │
│                             (anon key + RLS)       (memória) │
└────────────────────────────────────┬─────────────────────────┘
                                     ▼
                        Supabase: PostgreSQL + Auth
                        (RLS + constraint de exclusão)
```

---

## 2. Camadas

| Camada        | Pasta             | Responsabilidade                                                          |
| ------------- | ----------------- | ------------------------------------------------------------------------- |
| Apresentação  | `pages/`          | Telas de morador e administrador. Sem regra de negócio.                    |
| Moldura       | `layouts/`        | Estrutura compartilhada: cabeçalho, menu lateral, navegação inferior.      |
| Componentes   | `components/`     | Blocos reutilizáveis. `ui/` é o design system; `layout/` é a navegação.    |
| Estado        | `contexts/`       | Sessão do usuário (`AuthContext`) e dados do condomínio (`CondominiumContext`). |
| Hooks         | `hooks/`          | Acesso ao estado global e utilitários (`useMediaQuery`, `useAsyncData`).   |
| Dados         | `services/`       | Única porta de entrada para dados. Decide entre Supabase e modo demo.      |
| Domínio       | `types/`          | Tipos TypeScript do modelo de dados.                                       |
| Utilitários   | `utils/`          | Constantes, formatação de datas e utilitários de horário.                  |
| Estilo        | `styles/`         | Tokens de design (`@theme`) e estilos base.                                |

Regra de dependência: **pages → hooks/contexts → services**. Componentes de
apresentação não conhecem serviços; eles recebem dados por propriedades.

---

## 3. Decisões técnicas

### 3.1 Uma aplicação responsiva, não duas

Layout mobile-first com um único conjunto de rotas. O `AppLayout` renderiza:

- **Desktop (`lg:` e acima):** barra lateral fixa (`Sidebar`) + rodapé com assinatura.
- **Celular / tablet:** barra de navegação inferior (`MobileBottomNav`) e menu completo
  acessível pelo botão do cabeçalho (`TopBar` → `Sidebar` em modo gaveta).

O hook `useIsDesktop()` existe para comportamentos que exigem JavaScript; sempre que
possível, a adaptação é feita apenas com classes responsivas do Tailwind.

### 3.2 Camada de serviços com modo demonstração

Enquanto o Supabase não estiver configurado, `isDemoMode` é `true` e cada serviço
delega para `services/demo/demoStore.ts`. As páginas não sabem qual origem está ativa.

Essa decisão permite **apresentar o produto completo** sem backend, mantendo o mesmo
código que futuramente falará com o PostgreSQL.

### 3.3 Integridade garantida no banco

A prevenção de reservas sobrepostas **não depende do frontend**. O PostgreSQL usará
uma _constraint de exclusão_ sobre o intervalo `[start_at, end_at)` por quadra, o que
garante que **duas pessoas tentando reservar o mesmo horário simultaneamente resultem
em apenas uma reserva confirmada**. O serviço já trata o código de erro `23P01`
(violação de exclusão) e o traduz em mensagem amigável.

Ver [DATABASE.md](DATABASE.md).

### 3.4 Timezone fixo

Todo horário é armazenado com deslocamento `-04:00` e exibido em
**America/Manaus** (`TIMEZONE`). A conversão usa `date-fns-tz`
(`formatInTimeZone`, `toDateKey`), evitando erros de fuso do dispositivo do usuário.

### 3.5 Isolamento por condomínio

Toda entidade carrega `condominium_id`. A arquitetura já prevê múltiplos condomínios
(mesmo que o MVP opere um único ambiente de demonstração), de modo que consultas e
políticas de RLS sejam sempre delimitadas por condomínio.

### 3.6 Alias de importação

`@/*` aponta para `src/*` (configurado em [tsconfig.app.json](../tsconfig.app.json) e
em [vite.config.ts](../vite.config.ts)). Evita caminhos relativos longos (`../../..`).

> Nota: TypeScript 7 removeu a opção `baseUrl`; por isso os caminhos em `paths` são
> relativos ao `tsconfig` (`"./src/*"`).

---

## 4. Roteamento

As rotas vivem em [src/App.tsx](../src/App.tsx) via `createBrowserRouter`, com guardas
de acesso em [src/components/common/guards.tsx](../src/components/common/guards.tsx).

| Caminho                       | Tela                     | Acesso         |
| ----------------------------- | ------------------------ | -------------- |
| `/login`                      | Login                    | Público        |
| `/app`                        | Início do morador        | Autenticado    |
| `/app/quadras`                | Lista de quadras         | Autenticado    |
| `/app/quadras/:courtId`       | Quadra e horários        | Autenticado    |
| `/app/reservas`               | Minhas reservas          | Autenticado    |
| `/app/perfil`                 | Perfil                   | Autenticado    |
| `/admin`                      | Visão geral              | Administrador  |
| `/admin/reservas`             | Todas as reservas        | Administrador  |
| `/admin/quadras`              | Gerenciar quadras        | Administrador  |
| `/admin/moradores`            | Moradores                | Administrador  |
| `/admin/bloqueios`            | Bloqueios de horário     | Administrador  |
| `/admin/configuracoes`        | Regras de funcionamento  | Administrador  |

Guardas:

- `ProtectedRoute` — exige sessão ativa; caso contrário redireciona ao login.
- `RequireAdmin` — exige papel de administrador.
- `PublicOnlyRoute` — impede que usuários logados vejam a tela de login.

> **Importante:** as guardas são barreiras de **experiência**, não de segurança.
> A autorização efetiva é aplicada pelo **RLS** no banco de dados.

---

## 5. Identidade visual

| Token                   | Valor        | Uso                                  |
| ----------------------- | ------------ | ------------------------------------ |
| `--color-navy-900`      | `#14203d`    | Cor principal (cabeçalhos, marca).   |
| `--color-navy-800`      | `#1e2d51`    | Textos e títulos.                    |
| `--color-accent-500`    | `#12b76a`    | Cor de destaque (ações, bola da marca). |
| `--color-surface-muted` | `#f8fafc`    | Fundo claro da aplicação.            |
| `--radius-card`         | `0.875rem`   | Cantos suaves dos cards.             |
| `--shadow-card`         | sombra suave | Profundidade discreta dos cards.     |

- **Tipografia:** Inter (400–800), carregada no `index.html`.
- **Ícones:** [lucide-react](https://lucide.dev), traço fino e consistente.
- **Marca:** `components/brand/Logo.tsx` desenha uma quadra estilizada com uma bola
  verde de destaque — sem reutilizar identidade de outros sistemas.
- **Assinatura:** `DataShieldSignature` ("Uma solução DataShield") aparece de forma
  discreta no rodapé e na tela de acesso.

Os tokens são declarados uma única vez em [src/styles/globals.css](../src/styles/globals.css)
via `@theme`, ficando disponíveis como classes utilitárias (`bg-navy-900`, `text-accent-500`).

---

## 6. Estado e fluxo de dados

```text
main.tsx
 ├─ AuthProvider ......... sessão, papel (morador/admin), signIn/signOut
 └─ CondominiumProvider .. condomínio + quadras + regras de operação
      └─ App (RouterProvider)
           └─ páginas (dados pontuais via useAsyncData)
```

- **AuthContext** — resolve a sessão na inicialização e expõe `status`, `user`,
  `isAdmin`, `demoMode`. O papel vem do banco (`profiles.role`), nunca de estado
  controlado pelo usuário no frontend.
- **CondominiumContext** — carrega, uma única vez, o condomínio (pelo slug), suas
  quadras e as regras. Fornece `reload()` para atualizar após alterações.
- **useAsyncData** — encapsula carregamento/erro para dados específicos de cada tela
  (ex.: lista de reservas).

---

## 7. PWA e publicação

- `vite-plugin-pwa` gera o **manifest** e o **service worker** no build.
- Ícones (192, 512 e _maskable_) em `public/icons/`; favicon em `public/favicon.svg`.
- `theme_color: #14203d` e `background_color: #f8fafc` acompanham a identidade.
- `registerType: 'autoUpdate'` mantém o aplicativo atualizado silenciosamente.
- Publicação prevista na **Vercel**; o build gera `dist/` estático.
- **Notificações push estão fora do escopo** deste MVP.

---

## 8. Convenções de código

- **Idioma:** identificadores em inglês; textos de interface em **pt-BR**.
- **Componentes:** `PascalCase.tsx`, exportação nomeada (exceção: `App`).
- **Tipos do domínio:** reunidos em `src/types/database.ts`.
- **Sem libs de estado global** (Redux/Zustand): Context API é suficiente no escopo atual.
- **Sem framework de componentes visual** (MUI/Ant): o design system é próprio, em
  `components/ui/`, garantindo identidade única e bundle enxuto.
- **TypeScript estrito:** `noUnusedLocals` e `noUnusedParameters` ativos — imports e
  variáveis não usados quebram o build de propósito.
