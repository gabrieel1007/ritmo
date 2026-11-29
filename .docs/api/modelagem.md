# Modelagem — API

As entidades do Ritmo e como elas ficam no banco (PostgreSQL 17 com Drizzle ORM). A fonte da verdade é o `apps/api/src/modules/shared/database/schema.ts`; as migrations geradas a partir dele ficam em `apps/api/drizzle/`.

Baseado em [regras-de-negocio.md](../regras-de-negocio.md). As decisões técnicas por trás do modelo estão em [trade-offs.md](trade-offs.md).

---

## 1. Entidades

| Entidade | Tabela | O que é |
| --- | --- | --- |
| **Usuário** | `users` | A pessoa que usa o app: nome, e-mail e fuso horário. |
| **Conta de login** | `accounts` | Uma forma de entrar: **senha** ou **Google**. Um usuário pode ter as duas. |
| **Sessão** | `sessions` | Um login ativo em um aparelho. Vale 30 dias. |
| **Token de senha** | `password_reset_tokens` | O link de "Esqueci a senha". Vale 1 hora. |
| **Meta** | `goals` | Uma atividade e quantas vezes por semana a pessoa quer fazê-la (1 a 7). |
| **Marcação** | `goal_completions` | Cada vez que a pessoa tocou no chip da meta. |

**Como se relacionam**

- Um **usuário** tem várias contas de login, sessões, tokens de senha, metas e marcações. Apagar o usuário apaga tudo isso junto (TO-09).
- Uma **meta** pertence a um usuário e tem várias marcações. Apagar a meta apaga as marcações dela (RN-26, TO-09).
- Uma **marcação** pertence a uma meta e ao mesmo usuário dela. O `user_id` repetido na marcação deixa a busca da semana mais simples, sem passar por `goals`.

**O que não vira tabela (é calculado)**

| Conceito | Como sai |
| --- | --- |
| **Semana** | De domingo a sábado, a partir da data de hoje no fuso do usuário (RN-16, RN-19). |
| **Progresso da meta** (3/5) | Quantas marcações a meta tem na semana. |
| **Progresso da semana** (19 de 32, 59%) | Soma de `min(feitas, frequência)` de cada meta ÷ soma das frequências, arredondado (RN-39 a RN-41). |
| **"Feita hoje"** | A meta tem uma marcação com `completed_on` igual a hoje. |
| **Meta concluída** | Feitas ≥ frequência. |
| **"Semana fechada"** | Todas as metas concluídas (100%). |
| **Histórico** | As marcações da semana, da mais recente para a mais antiga, agrupadas pelo dia (`completed_on`). |
| **Iniciais do avatar** | Calculadas a partir do nome (`getInitials`, RN-10). |

## 2. Diagrama

```mermaid
erDiagram
    users ||--o{ accounts : "entra com"
    users ||--o{ sessions : "tem"
    users ||--o{ password_reset_tokens : "pede"
    users ||--o{ goals : "cadastra"
    goals ||--o{ goal_completions : "é marcada em"
    users ||--o{ goal_completions : "marca"

    users {
        uuid id PK
        text name
        text email UK
        text timezone
        timestamptz created_at
        timestamptz updated_at
    }
    accounts {
        uuid id PK
        uuid user_id FK
        auth_provider provider "password | google"
        text provider_account_id
        text password_hash "só em password"
        timestamptz created_at
        timestamptz updated_at
    }
    sessions {
        uuid id PK
        uuid user_id FK
        text token_hash UK
        timestamptz expires_at
        timestamptz created_at
    }
    password_reset_tokens {
        uuid id PK
        uuid user_id FK
        text token_hash UK
        timestamptz expires_at
        timestamptz used_at
        timestamptz created_at
    }
    goals {
        uuid id PK
        uuid user_id FK
        text title
        smallint weekly_frequency "1 a 7"
        timestamptz created_at
        timestamptz updated_at
    }
    goal_completions {
        uuid id PK
        uuid goal_id FK
        uuid user_id FK
        date completed_on "dia local"
        timestamptz completed_at
    }
```

## 3. Tabelas

**Em todas as tabelas**

- `id` é `uuid` na versão 7, gerado na API com `Bun.randomUUIDv7()` (TO-11).
- Datas e horas são `timestamptz`, com `default now()`. O `updated_at` é atualizado pelo Drizzle a cada `update`.
- Toda chave estrangeira usa `on delete cascade` (TO-09).

### `users`

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `name` | `text` not null | Usado nas iniciais do avatar (RN-10) |
| `email` | `text` not null, **único** | Guardado sem espaços e em minúsculas, então `Steve@Email.com` e `steve@email.com` são a mesma conta (RN-05) |
| `timezone` | `text` not null | Nome IANA, padrão `America/Sao_Paulo`. Atualizado quando o header `X-Timezone` vem diferente (RN-19, TO-10) |
| `created_at` / `updated_at` | `timestamptz` | |

### `accounts`

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `user_id` | `uuid` FK → `users` | |
| `provider` | enum `auth_provider` | `password` ou `google` |
| `provider_account_id` | `text` not null | Para `google`, o `sub` da conta Google. Para `password`, o e-mail |
| `password_hash` | `text` null | Hash argon2id da senha |
| `created_at` / `updated_at` | `timestamptz` | |

Restrições:

- **Único `(provider, provider_account_id)`:** uma conta Google só se liga a um usuário.
- **Único `(user_id, provider)`:** cada usuário tem no máximo uma conta de cada tipo.
- **Check `accounts_password_hash_ck`:** `password_hash` existe **se e somente se** o `provider` é `password`. Conta só do Google não tem linha `password`, e é assim que o login com senha sabe orientar a usar o Google (RN-07).

### `sessions`

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `user_id` | `uuid` FK → `users` | Índice `sessions_user_id_idx`, para apagar todas as sessões ao trocar a senha |
| `token_hash` | `text` not null, **único** | Só o hash SHA-256 do token. O token em si fica apenas no cookie |
| `expires_at` | `timestamptz` not null | 30 dias depois do login. Uma sessão vencida é apagada quando aparece (RN-09) |
| `created_at` | `timestamptz` | |

### `password_reset_tokens`

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `user_id` | `uuid` FK → `users` | Índice `(user_id, created_at)` |
| `token_hash` | `text` not null, **único** | Só o hash SHA-256 do token do link |
| `expires_at` | `timestamptz` not null | 1 hora depois de criado (RN-12) |
| `used_at` | `timestamptz` null | Preenchido quando a senha é trocada, ou quando um link mais novo é pedido |
| `created_at` | `timestamptz` | |

- Ao pedir um link novo, os anteriores ainda não usados recebem `used_at`, na mesma transação. Só o mais recente vale (RN-13).
- Um token só é válido com `used_at` vazio e `expires_at` no futuro.
- O intervalo de 60 segundos entre os pedidos (RN-14) **não** usa esta tabela: fica num limitador em memória, por e-mail.

### `goals`

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `user_id` | `uuid` FK → `users` | |
| `title` | `text` not null | Sem espaços nas pontas e com até 100 caracteres (validado pelo `@ritmo/schemas`). Check `goals_title_not_blank_ck`: não pode ser só espaços (RN-21) |
| `weekly_frequency` | `smallint` not null | Check `goals_weekly_frequency_ck`: entre 1 e 7 (RN-23) |
| `created_at` / `updated_at` | `timestamptz` | Os chips seguem a ordem de `created_at` |

Restrição:

- **Único `(user_id, lower(title))`:** o nome é único entre as metas da pessoa, sem diferenciar maiúsculas e minúsculas (RN-22). A API também confere antes de salvar, para responder `409 GOAL_TITLE_TAKEN`; o índice garante a regra quando dois pedidos chegam juntos.

### `goal_completions`

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `goal_id` | `uuid` FK → `goals` | |
| `user_id` | `uuid` FK → `users` | Índice `(user_id, completed_on)` para buscar a semana |
| `completed_on` | `date` not null | O **dia local** da pessoa, calculado no servidor (TO-10) |
| `completed_at` | `timestamptz` not null | O momento exato, mostrado como "21:40" no histórico |

Restrição:

- **Único `(goal_id, completed_on)`:** no máximo **uma marcação por meta por dia** (RN-29). Também resolve o clique duplo e dois aparelhos marcando ao mesmo tempo.

Desfazer é apagar a linha (RN-35).

## 4. Consultas principais

As consultas ficam nos repositórios (`goals.repository.ts` e `week.repository.ts`) e são escritas com o Drizzle. Abaixo, o SQL equivalente.

### Resumo da semana (chips e barra de progresso)

Usada por `GET /api/week` e pelas respostas de marcar, desfazer, cadastrar e editar.

```sql
select
  g.id,
  g.title,
  g.weekly_frequency,
  count(c.id)::int                                      as completed_count,
  coalesce(bool_or(c.completed_on = :today), false)     as done_today
from goals g
left join goal_completions c
  on c.goal_id = g.id
 and c.completed_on between :week_start and :week_end
where g.user_id = :user_id
group by g.id
order by g.created_at, g.id;
```

A partir dessas linhas, a API calcula:

- **meta concluída:** `completed_count >= weekly_frequency`;
- **progresso da semana:** soma de `min(completed_count, weekly_frequency)` ÷ soma de `weekly_frequency`, arredondado. Com `min`, uma meta cuja frequência foi reduzida abaixo do que já estava feito não passa de 100% (RN-25, RN-40).

### Marcar uma meta

`POST /api/goals/:goalId/completions`:

1. Calcula o `today` no fuso do usuário.
2. Confere que a meta é do usuário. Se não for, responde `404 GOAL_NOT_FOUND`.
3. Conta as marcações da meta na semana. Se já chegou à frequência, responde `409 GOAL_ALREADY_COMPLETED` (RN-30, RN-33).
4. Insere a marcação, sem erro quando o dia já tem uma:

   ```sql
   insert into goal_completions (id, user_id, goal_id, completed_on)
   values (:id, :user_id, :goal_id, :today)
   on conflict (goal_id, completed_on) do nothing
   returning id, goal_id, completed_on, completed_at;
   ```

5. Se nenhuma linha voltou, a meta já foi marcada hoje: `409 ALREADY_DONE_TODAY` (RN-29).

### Histórico

Usada por `GET /api/week`.

```sql
select c.id, c.goal_id, g.title, c.completed_on, c.completed_at
from goal_completions c
join goals g on g.id = c.goal_id
where c.user_id = :user_id
  and c.completed_on between :week_start and :week_end
order by c.completed_at desc;
```

O web agrupa as linhas por `completed_on` e mostra "Hoje", "Ontem" ou o dia da semana (RN-43 a RN-45).

### Desfazer uma marcação

`DELETE /api/goals/:goalId/completions/:completionId` busca a marcação pelo `id`, pela meta e pelo usuário. Só apaga se o `completed_on` estiver na semana atual; fora dela, responde `422 COMPLETION_NOT_IN_CURRENT_WEEK` (RN-34).
