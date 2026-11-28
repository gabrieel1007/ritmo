# Ritmo — API

Backend do **Ritmo**: a pessoa cadastra metas semanais ("meditar 5 vezes por semana"), marca cada vez que faz e acompanha o progresso da semana.

Cobre cadastro e login (autenticação feita na mão), recuperação de senha, metas, marcações diárias e o progresso da semana, com documentação interativa em pt-BR.

**Stack:** Bun · Elysia · Zod · PostgreSQL 17 · Drizzle ORM · Docker

## Como rodar

**Requisitos:** Git, Docker com Docker Compose e [Bun](https://bun.sh) 1.3+ (só para a opção A). As portas `3333` e `5432` precisam estar livres.

### 1. Clonar e configurar

```bash
git clone https://github.com/gabrieel1007/ritmo.git
cd ritmo/apps/api
cp .env.example .env
```

Defina o `PASSWORD_OPENAPI` no `.env`. Se o `compose.yml` não existir, rode `cp compose.example.yml compose.yml`.

### 2. Subir

**Opção A: desenvolvimento** (Bun na sua máquina, Postgres no Docker, recarrega ao salvar)

```bash
bun install
docker compose up -d postgres
bun run db:migrate
bun run db:seed   # opcional: usuário de exemplo
bun dev
```

**Opção B: tudo no Docker** (não precisa de Bun; as migrations rodam ao subir)

```bash
docker compose up -d --build
```

### 3. Conferir

```bash
curl http://localhost:3333/health
```

A resposta deve ser `{"status":"ok"}`. Depois abra **http://localhost:3333/openapi** com `USER_OPENAPI` / `PASSWORD_OPENAPI` para ver e testar todas as rotas.

Para parar: `docker compose down` (os dados ficam em `./docker/pgdata`).

## Variáveis de ambiente

| Variável                                              | Obrigatória | Padrão                            | O que é                                                                            |
| ----------------------------------------------------- | ----------- | --------------------------------- | ---------------------------------------------------------------------------------- |
| `DATABASE_URL`                                        | **Sim**     | —                                 | Conexão com o Postgres. Local: `postgres://postgres:postgres@localhost:5432/ritmo` |
| `USER_OPENAPI`                                        | **Sim**     | —                                 | Usuário da documentação da API                                                     |
| `PASSWORD_OPENAPI`                                    | **Sim**     | —                                 | Senha da documentação da API                                                       |
| `PORT`                                                | Não         | `3333`                            | Porta da API                                                                       |
| `NODE_ENV`                                            | Não         | `development`                     | Em `production`, o cookie de sessão exige HTTPS                                    |
| `WEB_URL`                                             | Não         | `http://localhost:5173`           | URL do front, usada no link de nova senha                                          |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Não         | `postgres` / `postgres` / `ritmo` | Credenciais do banco usadas pelo Docker Compose                                    |
| `POSTGRES_PORT`                                       | Não         | `5432`                            | Porta do Postgres na sua máquina                                                   |
| `TEST_DATABASE_URL`                                   | Não         | `…/ritmo_test`                    | Banco usado pelos testes (o nome precisa terminar em `_test`)                      |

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
| A API para ao subir com um erro do Zod     | Falta uma variável obrigatória no `.env`                                 |
| `500` ao criar conta                       | Faltam as tabelas: rode `bun run db:migrate`                             |
| O navegador não mantém a sessão            | Use `NODE_ENV=development` localmente (em produção o cookie exige HTTPS) |

## Saiba mais

- **Documentação da API**: http://localhost:3333/openapi (ou `/openapi/json` para Postman/Insomnia)
- **Arquitetura, estrutura, modelagem do banco, contrato da API, Docker e testes**: [`AGENTS.md`](AGENTS.md)
