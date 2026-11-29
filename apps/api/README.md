# Ritmo — API

Backend do **Ritmo**: a pessoa cadastra metas semanais ("meditar 5 vezes por semana"), marca cada vez que faz e acompanha o progresso da semana.

Cobre cadastro e login (autenticação feita na mão), recuperação de senha, metas, marcações diárias e o progresso da semana, com documentação interativa em pt-BR.

**Stack:** Bun · Elysia · Zod · PostgreSQL 17 · Drizzle ORM · Docker

## Como rodar

**Requisitos:** Git, [Bun](https://bun.sh) 1.3+ e Docker com Docker Compose. As portas `3333` (API), `5432` (Postgres), `1025` e `8025` (Mailpit) precisam estar livres.

Os comandos abaixo são rodados em `apps/api`. Para rodar a API e o web juntos a partir da raiz, veja o [README da raiz](../../README.md).

### 1. Configurar

```bash
bun install
cp .env.example .env
```

Os valores do `.env.example` já funcionam para rodar localmente.

### 2. Subir os serviços e a API

```bash
docker compose up -d --wait postgres mailpit
bun run db:migrate
bun run db:seed   # opcional: usuário de exemplo
bun dev
```

O `compose.yml` tem só os serviços locais (Postgres e Mailpit). A API roda com o Bun e recarrega ao salvar.

### 3. Conferir

```bash
curl http://localhost:3333/health
```

A resposta deve ser `{"status":"ok"}`. Depois abra **http://localhost:3333/docs** com `USER_OPENAPI` / `PASSWORD_OPENAPI` para ver e testar todas as rotas.

Para parar os serviços: `docker compose down` (os dados ficam em `./docker/pgdata` e `./data/mailpit`).

### E-mails em desenvolvimento

Os e-mails (como o link de recuperação de senha) chegam no Mailpit, em **http://localhost:8025** (usuário `admin`, senha `admin`), quando o `.env` tem:

```
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=admin
SMTP_PASSWORD=admin
```

Com o `SMTP_HOST` vazio, como vem no `.env.example`, o link só aparece no terminal da API.

## Imagem Docker

A imagem é buildada a partir da **raiz do repositório**, porque usa o `bun.lock` do monorepo e o pacote `@ritmo/schemas`:

```bash
docker build -f apps/api/Dockerfile -t ritmo-api:local .
```

A imagem não roda as migrations: aplique-as com `bun run db:migrate` no banco de destino antes de subir. Para rodar localmente, também a partir da raiz e apontando para o Postgres do compose (pare o `bun dev` antes, para liberar a porta `3333`):

```bash
docker run --rm -p 3333:3333 --env-file apps/api/.env \
  --add-host=host.docker.internal:host-gateway \
  -e DATABASE_URL=postgres://postgres:postgres@host.docker.internal:5432/ritmo \
  ritmo-api:local
```

Dentro do container, `localhost` é o próprio container, por isso o banco é acessado por `host.docker.internal`. A imagem roda com o usuário `bun` (sem root), expõe a porta `3333` e tem healthcheck em `/health`.

## Variáveis de ambiente

| Variável                                              | Obrigatória | Padrão                            | O que é                                                                            |
| ----------------------------------------------------- | ----------- | --------------------------------- | ---------------------------------------------------------------------------------- |
| `DATABASE_URL`                                        | **Sim**     | —                                 | Conexão com o Postgres. Local: `postgres://postgres:postgres@localhost:5432/ritmo` |
| `USER_OPENAPI`                                        | **Sim**     | —                                 | Usuário da documentação da API                                                     |
| `PASSWORD_OPENAPI`                                    | **Sim**     | —                                 | Senha da documentação da API                                                       |
| `PORT`                                                | Não         | `3333`                            | Porta da API                                                                       |
| `NODE_ENV`                                            | Não         | `development`                     | Em `production`, o cookie de sessão exige HTTPS                                    |
| `WEB_URL`                                             | Não         | `http://localhost:5173`           | URL do front, usada no link de nova senha                                          |
| `SMTP_HOST`                                           | Em produção | vazio                             | Servidor de e-mail. Vazio fora de produção: o link de nova senha só vai para o log |
| `SMTP_USER` / `SMTP_PASSWORD`                         | Em produção | vazio                             | Usuário e senha do servidor de e-mail                                              |
| `SMTP_PORT` / `SMTP_SECURE`                           | Não         | `587` / `false`                   | Porta e TLS do servidor de e-mail (Mailpit: `1025` / `false`)                      |
| `SMTP_FROM`                                           | Não         | `Ritmo <no-reply@ritmo.app>`      | Remetente dos e-mails                                                              |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`           | Não         | vazio                             | Credenciais do cliente OAuth do Google Cloud                                       |
| `GOOGLE_REDIRECT_URI`                                 | Não         | vazio                             | Endereço de retorno do Google. Em dev: `http://localhost:5173/api/auth/google/callback` |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Não         | `postgres` / `postgres` / `ritmo` | Credenciais do banco usadas pelo Docker Compose                                    |
| `POSTGRES_PORT`                                       | Não         | `5432`                            | Porta do Postgres na sua máquina                                                   |
| `TRUST_PROXY`                                         | Não         | `false`                           | `true` quando a API só é acessada pelo servidor do web (produção). Aí o limite de tentativas usa o IP real da pessoa, vindo do `X-Forwarded-For`. Com a API exposta direto, deixe `false` |
| `TEST_DATABASE_URL`                                   | Não         | `…/ritmo_test`                    | Banco usado pelos testes (o nome precisa terminar em `_test`)                      |

As três `GOOGLE_` são preenchidas juntas ou ficam todas vazias. Vazias, o botão "Continuar com Google" leva para `/entrar?error=google_failed`; preenchidas só em parte, a API não sobe.

## Scripts

| Comando                                               | O que faz                                     |
| ----------------------------------------------------- | --------------------------------------------- |
| `bun dev`                                             | API em modo watch                             |
| `bun start`                                           | API                                           |
| `bun run db:generate`                                 | Nova migration a partir do schema             |
| `bun run db:migrate`                                  | Aplica as migrations pendentes                |
| `bun run db:studio`                                   | Navegar pelo banco                            |
| `bun run db:seed`                                     | Cria o usuário de exemplo (veja abaixo)       |
| `bun run test`                                        | Todos os testes (precisa do Postgres rodando) |
| `bun run test:unit` / `test:integration` / `test:e2e` | Um tipo de teste                              |

## Dados de exemplo (seed)

`bun run db:seed` cria o usuário **Steve Rogers** com os dados das telas do Figma, para testar e demonstrar o app:

- **E-mail:** `steve@email.com` · **Senha:** `Senha@123`
- 8 metas e 19 de 32 vezes concluídas na semana atual (59%), com o histórico dos últimos 5 dias.

Como funciona:

- Só roda quando você executa o comando. Não roda ao subir a API, nos testes nem na imagem Docker.
- Se o Steve já existir (busca pelo e-mail), não cria nem altera nada e só mostra "Usuário já criado" no terminal. Para recriar os dados, apague o usuário antes de rodar de novo.
- As datas acompanham o dia de hoje. De domingo a quarta, as marcações que cairiam na semana anterior ficam de fora (o script avisa); de quinta a sábado entram todas.
- Usa o banco do `DATABASE_URL` do `.env`.

## Problemas comuns

| Problema                                   | Solução                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| `failed to connect to the docker API`      | Ligue o Docker (Docker Desktop, ou o serviço do Docker no Linux/WSL)     |
| `port is already allocated` / `EADDRINUSE` | Libere as portas `3333` / `5432`, ou mude `PORT` / `POSTGRES_PORT`       |
| A API para ao subir mostrando os campos inválidos | Falta uma variável obrigatória no `.env`, ou as `GOOGLE_` estão preenchidas só em parte |
| `500` ao criar conta                       | Faltam as tabelas: rode `bun run db:migrate`                             |
| O navegador não mantém a sessão            | Use `NODE_ENV=development` localmente (em produção o cookie exige HTTPS) |

## Saiba mais

- **Documentação da API**: http://localhost:3333/docs (ou `/docs/json` para Postman/Insomnia)
- **Arquitetura, estrutura, modelagem do banco, contrato da API, Docker e testes**: [`AGENTS.md`](AGENTS.md)
