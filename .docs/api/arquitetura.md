# Arquitetura — API

Como a API do Ritmo é organizada por dentro: as peças, os módulos, as camadas de cada módulo e como erros, logs, configuração e testes funcionam. O banco está em [modelagem.md](modelagem.md), e as decisões técnicas em [trade-offs.md](trade-offs.md).

Este documento explica as ideias. As regras detalhadas que o código segue (nomes, modelos de arquivo e o que cada camada pode ou não fazer) estão no [`apps/api/AGENTS.md`](../../apps/api/AGENTS.md), que é a referência quando os dois diferirem.

---

## 1. Visão geral

| Peça | Para quê |
| --- | --- |
| **Bun** | Roda a API, os testes e os scripts. Também traz o hash de senha (`Bun.password`) e o gerador de UUID v7 |
| **Elysia** | Servidor HTTP: rotas, cookies, plugins e a documentação OpenAPI em `/docs` |
| **Zod** | Valida o corpo e os parâmetros das requisições e as variáveis de ambiente |
| **PostgreSQL 17** | Banco de dados |
| **Drizzle ORM** | Consultas com tipos, e as migrations geradas pelo `drizzle-kit` |
| **`@ritmo/schemas`** | Pacote do monorepo compartilhado com o web |

**O contrato compartilhado.** O `packages/schemas` (`@ritmo/schemas`) guarda o que a API e o web precisam combinar: os schemas Zod dos formulários, os códigos de erro, os tipos das respostas e os limites dos campos (como os 100 caracteres do nome da meta). A API valida as requisições com os mesmos schemas que o web usa nos formulários. Assim, uma regra muda num lugar só, e a mensagem de erro é a mesma nos dois lados.

**O caminho de uma requisição.**

```
Requisição
  → plugins globais (log, erros e corpo JSON)
  → authGuard (rotas com login)
  → controller → command ou query → handler → service / repository → banco
```

A API inteira fica sob `/api`, menos o `/health` (que confere o banco com `select 1`) e a documentação (`/docs` e `/docs/json`, protegida por usuário e senha).

## 2. Módulos

O código fica em `apps/api/src/modules/`, um módulo por assunto, no estilo do NestJS:

| Módulo | Rotas | O que faz |
| --- | --- | --- |
| `auth` | `/api/auth/*` | Cadastro, login com senha e com Google, saída, recuperação de senha e o `authGuard`, que protege as rotas com login |
| `users` | `/api/me` | Devolve a pessoa logada (nome, e-mail e iniciais) |
| `goals` | `/api/goals/*` | Cadastrar, editar e excluir metas, marcar e desfazer marcações |
| `week` | `/api/week` | Tudo da tela "Sua semana": datas, resumo, metas e histórico |
| `shared` | — | O que todos usam e não é de nenhum assunto: banco, erros, log, corpo JSON, e-mail, documentação e calendário |

Cada módulo é um plugin do Elysia (`<módulo>.module.ts`) que cria as próprias peças e registra as rotas. Os módulos `users` e `week` só leem dados, então não têm commands.

Quando um módulo precisa de algo de outro, recebe a peça pronta pelo construtor, em vez de importar de qualquer lugar. Por exemplo, o `week` usa o cálculo de progresso do `goals` (`summarizeWeek`), e todos os módulos com login recebem o `authGuard` do `auth`.

## 3. Camadas dentro de um módulo

Cada caso de uso passa pelas mesmas camadas, cada uma com um papel:

```
controller → command / query → handler → service → repository → banco
                                       └─────────→ repository
```

| Camada | Papel | Exemplo |
| --- | --- | --- |
| **Controller** | Recebe a requisição, valida a entrada com Zod, monta o command ou a query, chama o handler e devolve a resposta. Também guarda a documentação da rota | `complete-goal.controller.ts` |
| **Command / Query** | Só os dados do caso de uso. Command para escrita, query para leitura | `CompleteGoalCommand` (usuário, meta e semana) |
| **Handler** | Um por caso de uso. Aplica as regras de negócio e coordena as chamadas. Não sabe nada de HTTP | `CompleteGoalHandler`: confere o dono, a frequência e se já foi marcada hoje |
| **Service** | Um por módulo. Regras usadas por mais de um handler | `GoalsSharedService`: achar a meta do usuário e montar o resultado com o resumo |
| **Repository** | A única camada que fala com o banco | `GoalsRepository`: `createCompletion`, `findProgress`… |
| **Interface** | O contrato do repository | `IGoalsRepository` |

**Por que assim.**

- O handler não conhece o banco nem o HTTP, então dá para testá-lo com um repository falso em memória, sem banco.
- O repository não tem regra de negócio, então dá para testá-lo contra o banco real, só pelas consultas.
- Separar escrita (command) de leitura (query) deixa claro, pelo nome do arquivo, se o caso de uso muda dados.

**Onde fica cada validação.**

- **Formato** (campo obrigatório, tipo, tamanho e e-mail válido): o schema Zod, aplicado no controller. Um erro vira `422 VALIDATION_ERROR`.
- **Regra de negócio** (nome repetido, uma marcação por dia e meta de outra pessoa): o handler ou o service, que lançam um `AppError`.

## 4. Autenticação

É toda feita no próprio código, sem biblioteca (ver TO-12).

**Senha.**

- Guardada com **argon2id** (`Bun.password`).
- No login, um e-mail sem conta e uma senha errada dão a mesma resposta (`401 INVALID_CREDENTIALS`). A API faz a verificação de senha mesmo sem conta, para o tempo de resposta também ser parecido (TO-05).

**Sessão no banco.**

- No cadastro e no login, a API gera um token aleatório de 32 bytes, guarda só o hash SHA-256 dele em `sessions` e envia o token no cookie `ritmo_session`.
- O cookie é `httpOnly` (o JavaScript da página não lê), `SameSite=Lax`, `Secure` em produção e vale 30 dias.
- Em cada rota com login, o `authGuard` lê o cookie, calcula o hash e procura a sessão:
  - sem cookie: `401 UNAUTHORIZED`;
  - sessão vencida ou inexistente: apaga a sessão e o cookie e responde `401 SESSION_EXPIRED`;
  - sessão válida: entrega à rota o `user`, a `session` e a semana atual (`calendar`) no fuso da pessoa, atualizando o fuso salvo se o header `X-Timezone` mudou (TO-10).
- Sair apaga a sessão. Trocar a senha apaga todas as sessões da pessoa.

**Recuperação de senha.**

- O link tem um token aleatório, guardado só como hash, que vale 1 hora.
- Pedir um link novo invalida os anteriores.
- A resposta é a mesma com ou sem conta (TO-05).
- Os e-mails saem pelo Nodemailer. Sem `SMTP_HOST`, fora de produção, o link só aparece no log.

**Google (OAuth 2.0 com OpenID Connect).**

1. `GET /api/auth/google` gera `state`, `code_verifier` (PKCE) e `nonce`, guarda-os num cookie de 10 minutos e redireciona para o Google.
2. No retorno (`/callback`), a API confere o `state`, troca o código pelo token usando o `code_verifier` e confere o `id_token`: emissor, destinatário, validade, `nonce` e e-mail verificado.
3. Depois, faz uma de três coisas:
   - uma conta Google já ligada entra direto;
   - um e-mail verificado que já tem conta com senha ganha o Google ligado a ela;
   - um e-mail novo vira uma conta sem senha.
4. Sem as três variáveis `GOOGLE_`, o botão leva para `/entrar?error=google_failed`.

**Limites de tentativa** (em memória, por processo):
- login: 5 a cada 15 minutos, por IP e e-mail;
- cadastro: 10 por hora, por IP;
- link de nova senha: 1 a cada 60 segundos, por e-mail.

## 5. Erros, logs e configuração

**Erros.**

- Handlers e services lançam `AppError(código, status, mensagem, detalhes?)`.
- Um tratador global (`shared/errors/error-handler.ts`) transforma qualquer erro numa resposta no mesmo formato:

  ```json
  { "code": "GOAL_TITLE_TAKEN", "message": "A goal named \"Meditar\" already exists", "title": "Meditar" }
  ```

- O `code` vem da lista do `@ritmo/schemas`, e é por ele que o web escolhe o texto em pt-BR. A `message` é em inglês, para quem desenvolve.
- Os casos sem `AppError` também viram esse formato:
  - JSON inválido: `400 INVALID_JSON`;
  - entrada inválida: `422 VALIDATION_ERROR`, com a lista de `fields`;
  - rota inexistente: `404 ROUTE_NOT_FOUND`;
  - qualquer outro erro: `500 INTERNAL_ERROR`, sem mostrar o erro do banco.

**Corpo das requisições.** O `body-guard` só aceita `Content-Type: application/json` (senão `415`) e corpos de até 100 KB (senão `413`).

**Logs.**
- Cada requisição que **não** termina em `2xx` gera uma linha JSON com método, caminho, status e duração (TO-03).
- As de sucesso, o `/health` e os testes não geram linha.

**Variáveis de ambiente.**
- O `src/env.ts` valida todas com Zod quando a API sobe. Se alguma estiver errada, a API para e lista os campos inválidos, em vez de rodar com um valor errado.
- Em produção, as `SMTP_` são obrigatórias.
- As três `GOOGLE_` são preenchidas juntas ou ficam todas vazias.
- A lista completa está no [README da API](../../apps/api/README.md).

## 6. Testes

Os testes ficam fora do `src`, em `apps/api/test/`, separados por módulo e por tipo, e rodam com `bun test`.

| Tipo | Banco | O que testa | Exemplo |
| --- | --- | --- | --- |
| **Unit** | Não | Handlers e services, com um repository falso em memória (`test/mocks/`). Regras de negócio e códigos de erro | Marcar uma meta já concluída dá `GOAL_ALREADY_COMPLETED` |
| **Integration** | Sim | Repositories contra o banco real: consultas, índices únicos, checks, cascades e transações | Duas marcações no mesmo dia: a segunda não entra |
| **E2E** | Sim | As rotas HTTP de ponta a ponta (`app.handle`): status, corpo, cookies e dono dos dados | Outra pessoa logada recebe `404` ao tentar marcar a meta de alguém |

**O banco `_test`.**

- Os testes de integração e e2e usam um banco separado, o `ritmo_test`.
- Ele é criado e migrado na primeira execução, e as tabelas são esvaziadas antes de cada arquivo e depois de cada teste.
- Por segurança, os testes só rodam num banco cujo nome termina em `_test`. Qualquer outro nome para a execução antes de tocar nos dados. Para trocar o banco, use `TEST_DATABASE_URL`.

**Comandos** (em `apps/api`, com o Postgres do compose rodando):

```bash
bun run test
bun run test:unit
bun run test:integration
bun run test:e2e
```

A CI roda a suíte inteira, com um Postgres, nos pull requests para a `main`.
