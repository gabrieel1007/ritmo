# Ritmo — API

Backend of **Ritmo**: people set weekly goals ("meditate 5 times a week"), mark each time they do them and follow their progress through the week.

It covers sign up and sign in (hand-made auth), password reset, goals, daily completions and the weekly progress, with interactive docs in pt-BR.

**Stack:** Bun · Elysia · Zod · PostgreSQL 17 · Drizzle ORM · Docker

## Getting started

**Requirements:** Git, Docker with Docker Compose, and [Bun](https://bun.sh) 1.3+ (only for option A). Ports `3333` and `5432` must be free.

### 1. Clone and configure

```bash
git clone https://github.com/gabrieel1007/ritmo.git
cd ritmo/apps/api
cp .env.example .env
```

Set `PASSWORD_OPENAPI` in `.env`. If `compose.yml` is missing, run `cp compose.example.yml compose.yml`.

### 2. Run

**Option A: development** (Bun on your machine, Postgres in Docker, reloads on save)

```bash
bun install
docker compose up -d postgres
bun run db:migrate
bun dev
```

**Option B: everything in Docker** (no Bun needed, migrations run on start)

```bash
docker compose up -d --build
```

### 3. Check

```bash
curl http://localhost:3333/health
```

It should answer `{"status":"ok"}`. Then open **http://localhost:3333/openapi** with `USER_OPENAPI` / `PASSWORD_OPENAPI` to see and try every route.

To stop: `docker compose down` (data stays in `./docker/pgdata`).

## Environment variables

| Variable | Required | Default | What it is |
| --- | --- | --- | --- |
| `DATABASE_URL` | **Yes** | — | Postgres connection. Local: `postgres://postgres:postgres@localhost:5432/ritmo` |
| `USER_OPENAPI` | **Yes** | — | Username of the API docs |
| `PASSWORD_OPENAPI` | **Yes** | — | Password of the API docs |
| `PORT` | No | `3333` | API port |
| `NODE_ENV` | No | `development` | In `production` the session cookie requires HTTPS |
| `WEB_URL` | No | `http://localhost:5173` | Web app URL, used in the password reset link |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | No | `postgres` / `postgres` / `ritmo` | Database credentials used by Docker Compose |
| `POSTGRES_PORT` | No | `5432` | Postgres port on your machine |
| `TEST_DATABASE_URL` | No | `…/ritmo_test` | Database for the tests (name must end with `_test`) |

## Scripts

| Command | What it does |
| --- | --- |
| `bun dev` | API in watch mode |
| `bun start` | API |
| `bun run db:generate` | New migration from the schema |
| `bun run db:migrate` | Apply pending migrations |
| `bun run db:studio` | Browse the database |
| `bun run test` | All tests (needs Postgres running) |
| `bun run test:unit` / `test:integration` / `test:e2e` | One test type |

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `failed to connect to the docker API` | Start Docker (Docker Desktop, or the Docker service on Linux/WSL) |
| `port is already allocated` / `EADDRINUSE` | Free `3333` / `5432`, or change `PORT` / `POSTGRES_PORT` |
| API stops on startup with a Zod error | A required variable is missing in `.env` |
| `500` on sign up | Tables are missing: run `bun run db:migrate` |
| Browser does not keep the session | Use `NODE_ENV=development` locally (production cookies need HTTPS) |

## Learn more

- **API docs**: http://localhost:3333/openapi (or `/openapi/json` for Postman/Insomnia)
- **Architecture, structure, database model, API contract, Docker and tests**: [`AGENTS.md`](AGENTS.md)
