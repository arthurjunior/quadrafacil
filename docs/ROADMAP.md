# Roadmap — QuadraFácil

Plano de evolução da plataforma **QuadraFácil** (DataShield Serviços de TI).
Ambiente de demonstração: **Residencial Marina Rio Belo**.

O desenvolvimento acontece em etapas. **Nenhuma etapa avança sem a verificação da
anterior.**

---

## Etapas de desenvolvimento

### ✅ Etapa 1 — Fundação do projeto

**Situação:** concluída.

- Estrutura de pastas (`components`, `pages`, `layouts`, `hooks`, `services`,
  `contexts`, `types`, `utils`, `styles`, `supabase/migrations`, `docs`).
- Dependências instaladas (React, TypeScript, Vite, Tailwind, Lucide, Router,
  date-fns-tz, Supabase JS, PWA).
- Identidade visual: paleta azul-marinho + verde, tipografia Inter, tokens `@theme`,
  marca própria e assinatura "Uma solução DataShield".
- Estrutura de navegação: `AppLayout` (sidebar no desktop, navegação inferior no
  celular) + `PublicLayout`; rotas e guardas definidas.
- Design system inicial em `components/ui/`.
- Camada de serviços e **modo demonstração** funcional.
- Documentação: `README.md`, `ARCHITECTURE.md`, `DATABASE.md`, `SECURITY.md`,
  `ROADMAP.md`.

**Entregável:** aplicação navegável com interface completa em dados fictícios.

---

### ⏳ Etapa 2 — Supabase, banco de dados, migrations e autenticação

- Criar projeto no Supabase e configurar `.env`.
- Migrations SQL versionadas: `condominiums`, `profiles`, `courts`, `reservations`,
  `court_blocks`, `condominium_settings`.
- Chaves estrangeiras, índices e restrições (`CHECK`, `EXCLUDE` anti-sobreposição).
- Habilitar **RLS** e criar as políticas descritas em [SECURITY.md](SECURITY.md).
- Gatilho `auth.users` → `profiles`.
- Login real (Supabase Auth) e desligamento do modo demonstração em produção.
- Seed: condomínio de demonstração + 5 quadras + configurações provisórias.

**Entregável:** autenticação real e banco íntegro, isolado por condomínio.

---

### ⏳ Etapa 3 — Cadastro e visualização das cinco quadras

- Persistência das quadras (Tênis 01, Tênis 02, Poliesportiva, Areia 01, Areia 02).
- Catálogo de quadras ligado ao banco (substituindo o store em memória).
- Selo de "modo demonstração" quando aplicável.

**Entregável:** as cinco quadras exibidas a partir do banco.

---

### ⏳ Etapa 4 — Calendário, disponibilidade e reservas

- Calendário responsivo (adaptado ao celular) e grade de horários.
- Estados visuais: **disponível**, **reservado**, **bloqueado**.
- Regras de reserva aplicadas: duração, limite por morador, antecedência mínima e
  máxima, horários e dias de funcionamento.
- Criação e cancelamento de reservas.
- Tratamento do erro `23P01` para reservas concorrentes.

**Entregável:** fluxo completo de reserva com integridade garantida no banco.

---

### ⏳ Etapa 5 — Painel do morador

- Saudação personalizada e nome do residencial.
- Resumo de próximas reservas e histórico.
- Atalho "Reservar quadra" e acesso ao perfil.
- Refinamento de estados vazios e mensagens de confirmação.

**Entregável:** experiência do morador completa e polida.

---

### ⏳ Etapa 6 — Painel administrativo e bloqueios

- Visão geral com indicadores (quadras, reservas do dia, próximas reservas,
  moradores, horários bloqueados).
- Reservas por dia, filtro por quadra e responsável.
- Gerenciamento de quadras (incluindo alteração de status).
- Criação e remoção de bloqueios de horário.
- Edição das regras de funcionamento (Configurações).

**Entregável:** administração plena do funcionamento da plataforma.

---

### ⏳ Etapa 7 — Segurança, testes e responsividade

- Revisão das políticas RLS e testes de isolamento entre condomínios.
- Testes: login, permissões, visualização de quadras, criação e cancelamento de
  reservas, bloqueios, reserva duplicada e **reservas simultâneas**.
- Verificação de responsividade em smartphone, tablet, notebook e desktop.
- Ajustes de acessibilidade (foco visível, contraste, navegação por teclado).

**Entregável:** sistema verificado e seguro.

---

### ⏳ Etapa 8 — Publicação e PWA

- Build de produção e publicação na **Vercel**.
- Conferência do **PWA**: manifest, ícones, instalação, funcionamento offline básico.
- Revisão de desempenho e tamanho de bundle.
- Documentação de operação e entrega ao condomínio.

**Entregável:** QuadraFácil em produção, instalável como aplicativo.

> **Nota:** notificações push **não** fazem parte deste MVP.

---

## Escopo futuro (fora do MVP)

Previstos na arquitetura, **não implementados** nesta versão:

- Pagamentos e cobrança de mensalidade.
- Integração com WhatsApp.
- Notificações automáticas e lembretes de reserva.
- Aplicativo nativo (iOS/Android).
- Integração com a portaria.
- Check-in por QR Code.
- Painel comercial para múltiplos clientes (multi-tenant pago).
- Auditoria e relatórios administrativos.

---

## Estado atual resumido

| Etapa | Descrição                         | Situação    |
| ----- | --------------------------------- | ----------- |
| 1     | Fundação do projeto               | ✅ Concluída |
| 2     | Supabase, banco e autenticação    | ⏳ Aguardando aprovação |
| 3     | Quadras                           | ⏳ Pendente  |
| 4     | Calendário e reservas             | ⏳ Pendente  |
| 5     | Painel do morador                 | ⏳ Pendente  |
| 6     | Painel administrativo e bloqueios | ⏳ Pendente  |
| 7     | Segurança, testes, responsividade | ⏳ Pendente  |
| 8     | Publicação e PWA                  | ⏳ Pendente  |
