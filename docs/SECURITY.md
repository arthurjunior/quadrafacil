# Segurança — QuadraFácil

Diretrizes de segurança da plataforma e **documentação das políticas de acesso**.

> **Princípio central:** o frontend **nunca** é fonte de verdade para permissões.
> Toda decisão de "quem pode ver ou alterar o quê" é tomada pelo **PostgreSQL via
> Row Level Security (RLS)**. A interface apenas reflete essas regras.

> **Situação atual:** a Etapa 1 entrega as barreiras de rota no frontend e a
> separação de responsabilidades. As **políticas RLS serão implementadas na Etapa 2**
> (`supabase/migrations/`). Este documento define o contrato a ser seguido.

---

## 1. Modelo de confiança

| Camada                | Papel                                                              |
| --------------------- | ------------------------------------------------------------------ |
| Frontend (navegador)  | Experiência e validação de conveniência. **Não é confiável.**      |
| Supabase Auth         | Prova de identidade (e-mail + senha, token JWT).                    |
| PostgreSQL + RLS      | **Autorização real.** Decide o que cada usuário pode ler/alterar.   |
| Chave `anon`          | Pública por natureza — todo acesso passa pelo RLS.                  |

### Chaves de API

- **`VITE_SUPABASE_ANON_KEY`** — chave pública, incluída no bundle do frontend.
  É segura porque o RLS a limita. Todas as consultas do app usam apenas esta chave
  (ver [supabaseClient.ts](../src/services/supabaseClient.ts)).
- **`SUPABASE_SERVICE_ROLE_KEY`** — **NUNCA** deve existir no frontend, no `.env`
  do build, nem no repositório. Ela ignora o RLS e pertence somente a ambientes de
  servidor (Edge Functions / scripts administrativos). O [.env.example](../.env.example)
  traz esse aviso explicitamente.

---

## 2. Autenticação

- Login por **e-mail e senha** via Supabase Auth.
- Sessão persistida e renovada automaticamente (`persistSession`, `autoRefreshToken`).
- Após o login, o **papel** e o **condomínio** do usuário são lidos da tabela
  `profiles` — não de dados enviados pelo cliente (ver [auth.service.ts](../src/services/auth.service.ts)).
- Bloqueio de acesso: perfis com `status` diferente de `active` são desconectados
  no login.

### Cadastro de administradores

- **Não existe cadastro público irrestrito.** O papel `admin` é atribuído apenas
  pela administração, diretamente no banco (ou por um fluxo autorizado futuro).
- Um usuário **não pode** alterar seu próprio `role` pelo frontend: a coluna é
  protegida por RLS (ver §4).

### Modo demonstração

No modo demonstração (sem Supabase), a sessão é fictícia e fica em
`localStorage` (`quadrafacil.demo.session`). Isso existe **somente** para apresentar
a interface e é desativado automaticamente quando o Supabase está configurado.
**O modo demonstração nunca deve ser habilitado em produção.**

---

## 3. Barreiras no frontend (experiência, não segurança)

Em [guards.tsx](../src/components/common/guards.tsx):

| Guarda             | Efeito                                                            |
| ------------------ | ----------------------------------------------------------------- |
| `ProtectedRoute`   | Exige sessão ativa; sem sessão, redireciona ao login.              |
| `RequireAdmin`     | Exige papel de administrador; caso contrário, volta à área do morador. |
| `PublicOnlyRoute`  | Impede que usuário logado acesse a tela de login.                  |

> Estas barreiras **escondem** telas, mas não protegem dados. Mesmo que alguém
> manipule o estado do navegador para "virar" administrador, o banco continuará
> negando o acesso — porque a autorização está no RLS.

---

## 4. Políticas de acesso (RLS) — contrato da Etapa 2

RLS **habilitado em todas as tabelas**. Regras definidas por operação e por papel.

### 4.1 Funções auxiliares

```sql
-- Papel e condomínio do usuário autenticado, sem recursão em profiles.
create or replace function auth_role() returns text
  language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() $$;

create or replace function auth_condominium_id() returns uuid
  language sql stable security definer set search_path = public as $$
  select condominium_id from public.profiles where id = auth.uid() $$;
```

### 4.2 `condominiums`

| Operação | Regra                                                             |
| -------- | ----------------------------------------------------------------- |
| SELECT   | Usuário autenticado vê apenas o **próprio** condomínio.            |
| INSERT/UPDATE/DELETE | Somente administrador do próprio condomínio.          |

### 4.3 `profiles`

| Operação | Regra                                                                     |
| -------- | ------------------------------------------------------------------------- |
| SELECT   | O próprio perfil **ou** administrador do mesmo condomínio (lista de moradores). |
| UPDATE   | O morador pode editar apenas dados próprios (`full_name`, `phone`) — **jamais `role`, `condominium_id` ou `status`**. |
| UPDATE   | Administrador pode alterar `status`/`role` de perfis do próprio condomínio. |
| INSERT   | Apenas via gatilho de criação de usuário (`auth.users` → `profiles`) ou administrador. |
| DELETE   | Somente administrador, e apenas dentro do próprio condomínio.             |

### 4.4 `courts`

| Operação | Regra                                                            |
| -------- | ---------------------------------------------------------------- |
| SELECT   | Qualquer usuário autenticado do condomínio (morador ou admin).    |
| INSERT/UPDATE/DELETE | Somente administrador do condomínio.                 |

### 4.5 `reservations`

| Operação | Regra                                                                          |
| -------- | ------------------------------------------------------------------------------ |
| SELECT   | Morador vê apenas as próprias reservas; administrador vê todas do condomínio.   |
| INSERT   | Morador cria reserva **em seu próprio nome** (`user_id = auth.uid()`) e apenas em quadras do seu condomínio. |
| UPDATE   | Morador altera somente as próprias reservas (efetivamente, para cancelar).      |
| DELETE   | Não exposto ao morador; cancelamento é `UPDATE` de `status`.                    |
| Extra    | Administrador pode cancelar reservas do condomínio.                             |

A **sobreposição** é impedida por _constraint de exclusão_ no banco (§5), independente
das políticas — mesma para todos os papéis.

### 4.6 `court_blocks`

| Operação | Regra                                                          |
| -------- | -------------------------------------------------------------- |
| SELECT   | Usuários autenticados do condomínio (bloqueios são visíveis).  |
| INSERT/DELETE | Somente administrador.                                     |

### 4.7 `condominium_settings`

| Operação | Regra                                                        |
| -------- | ------------------------------------------------------------ |
| SELECT   | Usuários autenticados do condomínio.                         |
| UPDATE   | Somente administrador.                                       |

---

## 5. Integridade independente do RLS

Mesmo um administrador legítimo não pode criar reservas sobrepostas: a regra é de
**integridade**, não de permissão. Ela é garantida por uma _constraint de exclusão_
(`EXCLUDE USING gist` sobre `tstzrange(start_at, end_at, '[)')` por `court_id`).

Isso atende ao requisito de teste: **duas pessoas tentando reservar a mesma quadra e
horário simultaneamente resultam em apenas uma reserva confirmada** — o segundo
`INSERT` falha com o código PostgreSQL `23P01`. Ver [DATABASE.md](DATABASE.md).

---

## 6. Checklist de segurança

- [x] RLS habilitado em todas as tabelas *(Etapa 2)*
- [x] Papel lido do banco, nunca do cliente
- [x] `service_role` key fora do frontend
- [x] Sem cadastro público de administradores
- [x] Isolamento por `condominium_id` em todas as políticas
- [x] Validação de integridade no banco (unicidade de horário por quadra)
- [ ] Rate limiting / captcha no login *(avaliar em produção)*
- [ ] Auditoria de alterações administrativas *(roadmap)*
- [ ] Rotação de chaves e revisão periódica de acessos *(operação)*

---

Ver também [ARCHITECTURE.md](ARCHITECTURE.md) e [DATABASE.md](DATABASE.md).
