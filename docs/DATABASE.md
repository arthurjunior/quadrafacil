# Banco de Dados — QuadraFácil

Modelo de dados da plataforma. O backend é **Supabase (PostgreSQL)**.

> **Situação atual:** a Etapa 1 entrega o **modelo planejado** e os **tipos TypeScript**
> correspondentes (`src/types/database.ts`). A criação efetiva das tabelas, índices,
> restrições e políticas RLS ocorre na **Etapa 2**, em `supabase/migrations/`.
> Enquanto isso, a aplicação usa dados fictícios em memória (modo demonstração).

---

## 1. Visão geral das entidades

```text
condominiums 1 ──── n profiles
      │ 1
      ├──── n courts 1 ──── n reservations
      │            │ 1
      │            └──── n court_blocks
      │ 1
      └──── 1 condominium_settings
```

Toda entidade carrega `condominium_id` (direta ou indiretamente), garantindo o
**isolamento de dados por condomínio**.

---

## 2. Tabelas

### `condominiums`

| Coluna     | Tipo          | Notas                                        |
| ---------- | ------------- | -------------------------------------------- |
| id         | uuid, PK      | `gen_random_uuid()`                          |
| name       | text, NN      | Ex.: "Residencial Marina Rio Belo".          |
| slug       | text, NN, UQ  | Identificador de URL (`residencial-marina-rio-belo`). |
| status     | text, NN      | `active` \| `inactive` \| `suspended`.        |
| created_at | timestamptz   | `now()`                                       |

### `profiles`

Espelha `auth.users` (1:1). O papel do usuário vive aqui — **nunca no cliente**.

| Coluna         | Tipo         | Notas                                             |
| -------------- | ------------ | ------------------------------------------------- |
| id             | uuid, PK     | Igual a `auth.users.id`.                          |
| condominium_id | uuid, FK     | → `condominiums.id`.                              |
| full_name      | text, NN     |                                                    |
| email          | text, NN     |                                                    |
| phone          | text         | Opcional.                                         |
| unit           | text         | Bloco/apto (uso futuro).                          |
| role           | text, NN     | `resident` \| `admin`. **Controlado pelo banco.** |
| status         | text, NN     | `active` \| `inactive` \| `suspended`.            |
| created_at     | timestamptz  | `now()`                                            |

### `courts`

| Coluna           | Tipo            | Notas                                                  |
| ---------------- | --------------- | ------------------------------------------------------ |
| id               | uuid, PK        |                                                         |
| condominium_id   | uuid, FK, NN    | → `condominiums.id`.                                    |
| name             | text, NN       | Ex.: "Tênis 01".                                        |
| category         | text, NN       | `tennis` \| `multi_sport` \| `sand`.                    |
| description      | text           |                                                         |
| supported_sports | text[], NN     | `tennis` \| `futsal` \| `basketball` \| `beach_volleyball`. |
| status           | text, NN       | `available` \| `maintenance` \| `unavailable`.          |
| display_order    | integer, NN    | Ordem no catálogo.                                      |
| created_at       | timestamptz    | `now()`                                                  |

### `reservations`

| Coluna         | Tipo         | Notas                                                    |
| -------------- | ------------ | -------------------------------------------------------- |
| id             | uuid, PK     |                                                           |
| condominium_id | uuid, FK, NN | → `condominiums.id`.                                      |
| court_id       | uuid, FK, NN | → `courts.id`.                                            |
| user_id        | uuid, FK, NN | → `profiles.id`.                                          |
| sport          | text, NN     | Modalidade escolhida.                                     |
| start_at       | timestamptz  | `NN`. Início do intervalo.                                |
| end_at         | timestamptz  | `NN`. Fim do intervalo.                                   |
| status         | text, NN     | `confirmed` \| `cancelled` \| `completed`.                |
| notes          | text         |                                                           |
| created_at     | timestamptz  | `now()`                                                    |
| updated_at     | timestamptz  | `now()`                                                    |

**Restrição de integridade (chave do requisito de concorrência):**

- `CHECK (end_at > start_at)`
- _Constraint de exclusão_ por quadra, considerando apenas reservas `confirmed`:

  ```sql
  ALTER TABLE reservations
    ADD CONSTRAINT reservations_no_overlap
    EXCLUDE USING gist (
      court_id WITH =,
      tstzrange(start_at, end_at, '[)') WITH &&
    )
    WHERE (status = 'confirmed');
  ```

  Requer `btree_gist`. É essa restrição — e não o frontend — que garante que
  **duas reservas simultâneas para a mesma quadra e horário resultem em uma única
  confirmada**. O segundo `INSERT` falha com o código PostgreSQL `23P01`.

### `court_blocks`

| Coluna         | Tipo         | Notas                                  |
| -------------- | ------------ | -------------------------------------- |
| id             | uuid, PK     |                                         |
| condominium_id | uuid, FK, NN | → `condominiums.id`.                    |
| court_id       | uuid, FK, NN | → `courts.id`.                          |
| start_at       | timestamptz  | `NN`.                                   |
| end_at         | timestamptz  | `NN`.                                   |
| reason         | text         | Motivo do bloqueio.                     |
| created_by     | uuid, FK     | → `profiles.id` (administrador).        |
| created_at     | timestamptz  | `now()`                                  |

Sugestão de integridade: `CHECK (end_at > start_at)` e uma _constraint de exclusão_
equivalente à de `reservations`, para impedir bloqueios sobrepostos na mesma quadra.

### `condominium_settings`

Configurações operacionais, em JSONB para permitir evolução sem novas migrations.

| Coluna         | Tipo         | Notas                                    |
| -------------- | ------------ | ---------------------------------------- |
| id             | uuid, PK     |                                           |
| condominium_id | uuid, FK, UQ | → `condominiums.id` (uma linha por condomínio). |
| settings       | jsonb, NN    | Estrutura `CondominiumRules`.            |
| updated_at     | timestamptz  | `now()`                                   |

Formato de `settings` (valores iniciais provisórios, definidos em `DEMO_SETTINGS`):

```json
{
  "slot_duration_minutes": 60,
  "max_active_reservations_per_user": 3,
  "max_advance_days": 14,
  "min_cancel_hours": 2,
  "opening_time": "06:00",
  "closing_time": "22:00",
  "available_weekdays": [0, 1, 2, 3, 4, 5, 6]
}
```

> **Aviso:** estes valores **não representam as regras oficiais do Residencial Marina
> Rio Belo**. São parâmetros fictícios de demonstração, editáveis pelo administrador.

---

## 3. Quadras iniciais (dados de demonstração)

| Ordem | Nome          | Categoria        | Modalidades                | Status inicial  |
| ----- | ------------- | ---------------- | -------------------------- | --------------- |
| 1     | Tênis 01      | `tennis`         | Tênis                      | `available`     |
| 2     | Tênis 02      | `tennis`         | Tênis                      | `available`     |
| 3     | Poliesportiva | `multi_sport`    | Futsal, Basquete           | `available`     |
| 4     | Areia 01      | `sand`           | Vôlei de Areia             | `available`     |
| 5     | Areia 02      | `sand`           | Vôlei de Areia             | `maintenance`   |

> Os horários de funcionamento são **provisórios** (06:00–22:00) e não refletem
> informação oficial do condomínio.

---

## 4. Índices recomendados

| Tabela        | Índice                                          | Motivo                          |
| ------------- | ----------------------------------------------- | ------------------------------- |
| profiles      | `(condominium_id, role)`                        | Listar moradores/admins.        |
| courts        | `(condominium_id, display_order)`               | Catálogo ordenado.              |
| reservations  | `(court_id, start_at)`                          | Consulta de disponibilidade.    |
| reservations  | `(user_id, start_at)`                           | "Minhas reservas".              |
| reservations  | `(condominium_id, start_at)`                    | Painel administrativo por dia.  |
| court_blocks  | `(court_id, start_at)`                          | Detecção de conflito.           |

Somados ao índice GiST criado pela _constraint de exclusão_.

---

## 5. Migrations

As migrations SQL ficam em [`supabase/migrations/`](../supabase/migrations/) e são
versionadas com o padrão de timestamp do Supabase CLI:

```text
supabase/migrations/
├─ 20260101000000_init_schema.sql        # tabelas, enums, FKs, índices
├─ 20260101000100_integrity_constraints.sql  # CHECK e EXCLUDE (sobreposição)
├─ 20260101000200_rls_policies.sql       # Row Level Security
└─ 20260101000300_seed_demo.sql          # condomínio + 5 quadras + configurações
```

A ordem e a nomenclatura serão definidas na **Etapa 2**. Nenhum arquivo foi criado aqui
ainda para não antecipar decisões de modelagem.

---

## 6. Integridade e concorrência — resumo

| Regra                                          | Onde é garantida                     |
| ---------------------------------------------- | ------------------------------------ |
| Sem sobreposição de reservas na mesma quadra    | `EXCLUDE` (GiST) no PostgreSQL       |
| Sem reserva em horário bloqueado               | Consulta + trigger/política (Etapa 2) |
| `end_at` posterior a `start_at`                | `CHECK`                              |
| Papel do usuário (morador/admin)                | `profiles.role` + RLS                |
| Isolamento por condomínio                       | FKs + políticas RLS por `condominium_id` |
| Reserva apenas em dias/horários válidos         | Validação de serviço + `condominium_settings` |

Ver também [SECURITY.md](SECURITY.md) e [ARCHITECTURE.md](ARCHITECTURE.md).
