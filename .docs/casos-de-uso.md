# Casos de uso e endpoints — Ritmo

Cada **caso de uso** (o que a pessoa faz numa tela) aponta para o **endpoint** da API que o atende. Serve para validar que toda tela tem API e que nenhum endpoint sobra.

Baseado em [regras-de-negocio.md](regras-de-negocio.md), [criterios-aceite.md](criterios-aceite.md), [api/modelagem.md](api/modelagem.md) e [telas/](web/telas/README.md).

---

## 1. Resumo dos endpoints

| # | Método | Rota | Para quê | Login? |
| --- | --- | --- | --- | --- |
| E-01 | `POST` | `/auth/sign-up` | Criar conta com e-mail | — |
| E-02 | `POST` | `/auth/sign-in` | Entrar com e-mail e senha | — |
| E-03 | `GET` | `/auth/google` | Iniciar login com Google (redirect) | — |
| E-04 | `GET` | `/auth/google/callback` | Retorno do Google | — |
| E-05 | `POST` | `/auth/sign-out` | Sair | ✅ |
| E-06 | `POST` | `/auth/password/forgot` | Pedir link de nova senha | — |
| E-07 | `GET` | `/auth/password/reset/:token` | Validar link (mostra o e-mail ou "expirou") | — |
| E-08 | `POST` | `/auth/password/reset` | Salvar nova senha | — |
| E-09 | `GET` | `/me` | Dados do usuário logado (e checar sessão) | ✅ |
| E-10 | `GET` | `/week` | Tudo da tela "Sua semana" | ✅ |
| E-11 | `GET` | `/goals` | Lista de "Suas metas" | ✅ |
| E-12 | `POST` | `/goals` | Cadastrar meta | ✅ |
| E-13 | `PATCH` | `/goals/:id` | Editar meta | ✅ |
| E-14 | `DELETE` | `/goals/:id` | Excluir meta (e desfazer cadastro) | ✅ |
| E-15 | `POST` | `/goals/:id/completions` | Marcar meta (+1) | ✅ |
| E-16 | `DELETE` | `/goals/:goalId/completions/:completionId` | Desfazer marcação | ✅ |

**16 endpoints** cobrem todas as telas. A autenticação (E-01 a E-09) é **feita na mão**, sem biblioteca, porque é um teste técnico. E-03 e E-04 (Google) ficam para o fim e são opcionais.

---

## 2. Convenções

- **Base:** `/api` (ex.: `POST /api/goals`).
- **Sessão:** cookie `httpOnly` + `secure` + `sameSite=lax`. Sem sessão ou sessão vencida → `401` → o front vai para "Entrar" com o aviso "Sua sessão expirou" (RN-09).
- **Fuso horário:** o front envia `X-Timezone: America/Sao_Paulo` em toda requisição. O servidor usa esse valor para calcular "hoje" e a semana (RN-19) e atualiza `users.timezone` quando mudar. Sem o header, usa o valor salvo.
- **IDs:** `uuid` v7 em todas as respostas.
- **Datas:** `completedAt` em ISO 8601 UTC; `completedOn`, `weekStart`, `weekEnd` e `today` como `YYYY-MM-DD`, no fuso da pessoa.
- **Erros:** sempre no formato abaixo. O front decide o texto pela `code`.

```json
{ "code": "GOAL_TITLE_TAKEN", "message": "Você já tem a meta \"Meditar\"." }
```

---

## 3. Acesso

### UC-01 · Criar conta com e-mail
Tela: [criar-conta](web/telas/criar-conta.md) · Regras: RN-02, RN-03, RN-04, RN-05

**E-01 `POST /auth/sign-up`**

```json
// request
{ "name": "Mariana Albuquerque", "email": "mariana@gmail.com", "password": "********" }
// 201 + cookie de sessão
{ "user": { "id": "…", "name": "Mariana Albuquerque", "email": "mariana@gmail.com", "initials": "MA" } }
```

| Status | `code` | Mensagem na tela |
| --- | --- | --- |
| 422 | `VALIDATION_ERROR` | Campo inválido (e-mail, senha < 8) |
| 409 | `EMAIL_TAKEN` | "Já existe uma conta com esse e-mail. Quer entrar?" |

Depois: o front vai para [primeira-meta](web/telas/primeira-meta.md).

### UC-02 · Entrar com e-mail e senha
Tela: [entrar](web/telas/entrar.md) · Regras: RN-06, RN-07

**E-02 `POST /auth/sign-in`**

```json
// request
{ "email": "mariana@gmail.com", "password": "********" }
// 200 + cookie de sessão
{ "user": { … } }
```

| Status | `code` | Mensagem na tela |
| --- | --- | --- |
| 401 | `INVALID_CREDENTIALS` | "E-mail ou senha incorretos. Confira e tente de novo." |
| 409 | `GOOGLE_ONLY_ACCOUNT` | "Essa conta foi criada com o Google. Use "Continuar com Google" para entrar." |
| 429 | `TOO_MANY_ATTEMPTS` | (proteção contra força bruta — não está no Figma) |

### UC-03 · Entrar ou criar conta com Google
Telas: [entrar](web/telas/entrar.md), [criar-conta](web/telas/criar-conta.md) · Regra: RN-08

- **E-03 `GET /auth/google`** → redireciona para o Google.
- **E-04 `GET /auth/google/callback`** → cria o usuário (se não existir), cria a sessão e redireciona para o front:
  - sucesso → `/` (semana ou primeira meta)
  - cancelado → `/entrar?error=google_cancelled` → aviso informativo
  - falhou → `/entrar?error=google_failed` → "Não deu pra entrar com o Google agora…"

### UC-04 · Sair
**E-05 `POST /auth/sign-out`** → `204`, apaga a sessão e o cookie.

> No Figma não há botão "Sair", mas o ícone `log-out` está nos componentes. Provavelmente fica num menu do avatar.

### UC-05 · Checar sessão / carregar usuário
**E-09 `GET /me`** → `200 { user }` ou `401 SESSION_EXPIRED`.

O front chama ao abrir o app para decidir entre "Entrar" e "Sua semana" e para mostrar as iniciais no avatar.

### UC-06 · Pedir link de nova senha
Telas: [esqueci-senha](web/telas/esqueci-senha.md), [confira-email](web/telas/confira-email.md) · Regras: RN-11, RN-13, RN-14

**E-06 `POST /auth/password/forgot`**

```json
// request
{ "email": "mariana@gmail.com" }
// 202 — SEMPRE, exista ou não a conta
{ "resendAvailableAt": "2026-11-26T21:41:00Z" }
```

| Status | `code` | Na tela |
| --- | --- | --- |
| 429 | `RESEND_COOLDOWN` | Botão "Reenviar em 0:45" (o body traz `resendAvailableAt`) |

"Reenviar link" chama o **mesmo endpoint**. Cada envio invalida os links anteriores.

### UC-07 · Abrir o link do e-mail
Telas: [nova-senha](web/telas/nova-senha.md), [link-expirado](web/telas/link-expirado.md) · Regra: RN-12

**E-07 `GET /auth/password/reset/:token`**

| Status | Resposta | Na tela |
| --- | --- | --- |
| 200 | `{ "email": "mariana@gmail.com" }` | "Crie uma nova senha — Para a conta …" |
| 410 | `RESET_TOKEN_EXPIRED` | "Esse link expirou" |

### UC-08 · Salvar nova senha
**E-08 `POST /auth/password/reset`**

```json
{ "token": "…", "password": "********" }
```

→ `204`. Erros: `410 RESET_TOKEN_EXPIRED`, `422 VALIDATION_ERROR`. A confirmação "Repita a nova senha" é validada **só no front**.

---

## 4. Semana

### UC-09 · Ver a semana
Telas: [semana](web/telas/semana.md), [primeira-meta](web/telas/primeira-meta.md) · Regras: RN-16, RN-39 a RN-46

**E-10 `GET /week`**: um único endpoint alimenta a tela inteira (cabeçalho, barra, chips e histórico).

```json
{
  "weekStart": "2026-11-22",
  "weekEnd": "2026-11-28",
  "today": "2026-11-26",
  "nextWeekStart": "2026-11-29",
  "summary": { "completed": 19, "total": 32, "percentage": 59, "isClosed": false },
  "goals": [
    {
      "id": "…",
      "title": "Meditar",
      "weeklyFrequency": 5,
      "completedCount": 3,
      "doneToday": true,
      "isCompleted": false
    }
  ],
  "history": [
    {
      "id": "…",
      "goalId": "…",
      "goalTitle": "Beber 2 litros de água",
      "completedOn": "2026-11-26",
      "completedAt": "2026-11-27T00:40:00Z"
    }
  ]
}
```

- `goals` vazio → o front mostra **Primeira meta**.
- `history` vazio → "Você ainda não completou nenhuma meta nesta semana…".
- `summary.isClosed` → aviso "Semana fechada".
- Os rótulos "Hoje", "Ontem" e "Terça" são montados **no front** a partir de `completedOn` e `today`.
- **Sem conexão:** o front guarda a última resposta de `/week` com o horário ("Mostrando o que foi salvo às 10:31").

### UC-10 · Marcar uma meta
Tela: [estados-semana](web/telas/estados-semana.md) · Regras: RN-28 a RN-33

**E-15 `POST /goals/:id/completions`**: sem body. O servidor usa a hora atual e o fuso da pessoa.

```json
// 201
{
  "completion": { "id": "…", "goalId": "…", "completedOn": "2026-11-26", "completedAt": "…" },
  "goal": { "id": "…", "completedCount": 4, "weeklyFrequency": 5, "doneToday": true, "isCompleted": false },
  "summary": { "completed": 20, "total": 32, "percentage": 63, "isClosed": false }
}
```

| Status | `code` | Na tela |
| --- | --- | --- |
| 409 | `ALREADY_DONE_TODAY` | Chip fica "feito hoje" (atualiza a tela) |
| 409 | `GOAL_ALREADY_COMPLETED` | "Você já completou "Meditar" 5x nesta semana." · Entendi |
| 404 | `GOAL_NOT_FOUND` | Meta excluída em outro aparelho → recarregar `/week` |
| 5xx / rede | — | Contagem volta ao valor anterior + "Não deu pra marcar "Meditar"." · Tentar de novo |

O front faz **atualização otimista** (soma +1 na hora) e desfaz se der erro.

### UC-11 · Desfazer uma marcação
Telas: [semana](web/telas/semana.md), toast de marcação · Regras: RN-34 a RN-38

**E-16 `DELETE /goals/:goalId/completions/:completionId`** → `200` com o `goal` e o `summary` atualizados (mesmo formato do UC-10).

| Status | `code` | Na tela |
| --- | --- | --- |
| 404 | `COMPLETION_NOT_FOUND` | Já foi desfeita → recarregar `/week` |
| 422 | `COMPLETION_NOT_IN_CURRENT_WEEK` | Só dá para desfazer marcações da semana atual |
| 5xx / rede | — | "Não deu pra desfazer. Tente de novo." · Tentar de novo |

---

## 5. Metas

### UC-12 · Cadastrar meta
Tela: [cadastrar-meta](web/telas/cadastrar-meta.md) · Regras: RN-20 a RN-23, RN-27

**E-12 `POST /goals`**

```json
// request
{ "title": "Meditar", "weeklyFrequency": 3 }
// 201
{ "goal": { "id": "…", "title": "Meditar", "weeklyFrequency": 3, "completedCount": 0, "doneToday": false, "isCompleted": false } }
```

| Status | `code` | Na tela |
| --- | --- | --- |
| 422 | `VALIDATION_ERROR` | "Dê um nome para a meta." / "Escolha de 1 a 7 vezes." |
| 409 | `GOAL_TITLE_TAKEN` | "Você já tem a meta "Meditar". Use outro nome." |
| 5xx / rede | — | "Não deu pra salvar a meta. Confira a conexão e tente de novo." |

**Desfazer** no toast "Meta cadastrada" → **E-14 `DELETE /goals/:id`**.

### UC-13 · Ver "Suas metas"
Tela: [gerenciar-metas](web/telas/gerenciar-metas.md) · Regras: RN-47, RN-48

**E-11 `GET /goals`**

```json
{
  "summary": { "goalsCount": 8, "totalWeeklyFrequency": 32 },
  "goals": [
    { "id": "…", "title": "Meditar", "weeklyFrequency": 5, "completedCount": 3, "isCompleted": false }
  ]
}
```

> Dá para reaproveitar `GET /week` aqui, porque os dados são quase os mesmos. Manter o endpoint separado deixa a tela independente e mais leve (sem histórico).

### UC-14 · Editar meta
Tela: [editar-meta](web/telas/editar-meta.md) · Regras: RN-24, RN-25

**E-13 `PATCH /goals/:id`**

```json
// request (campos opcionais)
{ "title": "Meditar", "weeklyFrequency": 2 }
// 200
{ "goal": { "id": "…", "title": "Meditar", "weeklyFrequency": 2, "completedCount": 3, "isCompleted": true } }
```

| Status | `code` | Na tela |
| --- | --- | --- |
| 422 | `VALIDATION_ERROR` | Nome vazio / fora de 1–7 |
| 409 | `GOAL_TITLE_TAKEN` | "Você já tem a meta "Nadar". Use outro nome." |
| 404 | `GOAL_NOT_FOUND` | Meta não existe mais |

O aviso "Você já marcou 3 vezes… Com 2, a meta fica fechada até domingo." é calculado **no front**, com o `completedCount` que já veio da lista. Não precisa de endpoint.

### UC-15 · Excluir meta
Tela: [excluir-meta](web/telas/excluir-meta.md) · Regra: RN-26

**E-14 `DELETE /goals/:id`** → `204`. Apaga a meta e as marcações dela (cascade).

- O texto "As **3** vezes que você marcou…" usa o `completedCount` da lista.
- Erro → toast "Não deu pra excluir "Meditar". Confira a conexão." · Tentar de novo.

---

## 6. Matriz tela × endpoint

| Tela | Endpoints |
| --- | --- |
| Entrar | E-02, E-03, E-04 |
| Criar conta | E-01, E-03, E-04 |
| Esqueceu a senha | E-06 |
| Confira seu e-mail | E-06 (reenviar) |
| Crie uma nova senha | E-07, E-08 |
| Esse link expirou | E-07 |
| Abrir o app / avatar | E-09 |
| Primeira meta | E-10, E-12 |
| Sua semana | E-10, E-15, E-16 |
| Cadastrar meta | E-12, E-14 (desfazer) |
| Suas metas | E-11 |
| Editar meta | E-13 |
| Excluir meta | E-14 |
| Sair | E-05 |

---

## 7. Pontos para validar

| # | Pergunta | Proposta |
| --- | --- | --- |
| 1 | Autenticação própria ou Better Auth? | ✅ **Decidido: própria (feita na mão)**, por ser um teste técnico. |
| 2 | Onde fica o botão "Sair"? | Não está nas telas; sugerir um menu no avatar. |
| 3 | `GET /goals` separado ou reaproveitar `GET /week`? | Separado (mais simples de cachear e de evoluir). |
| 4 | Fuso no header `X-Timezone` ou salvo no usuário? | ✅ **Decidido: os dois.** Salvar em `users.timezone` e atualizar quando o header mudar. |
| 5 | Desfazer marcação de dias anteriores da semana? | Permitido (o Figma mostra "Desfazer" em todos os dias). |
| 6 | Mudanças em tempo real entre aparelhos? | Não por enquanto: o `409` e o recarregamento de `/week` resolvem. Depois dá para pensar em polling ou SSE. |
