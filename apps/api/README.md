# Ritmo — API

Backend of **Ritmo**, an app to plan and track weekly goals.

## Stack

| What | Tool |
| --- | --- |
| Runtime | [Bun](https://bun.sh) |
| HTTP framework | [Elysia](https://elysiajs.com) |
| Validation | [Zod](https://zod.dev) |
| Database | PostgreSQL 17 (Docker) |
| ORM and migrations | [Drizzle ORM](https://orm.drizzle.team) + drizzle-kit |
| Postgres driver | [postgres.js](https://github.com/porsager/postgres) |
| Language | TypeScript |

## Getting started

Requirements: Bun and Docker.

```bash
cp .env.example .env
docker compose up -d
bun install
bun run db:migrate
bun dev
```

The API starts at `http://localhost:3333`. Check it with `GET /health`.

## Environment variables

Defined in `.env` (copy from `.env.example`).

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | — | Postgres connection string. Local: `postgres://postgres:postgres@localhost:5432/ritmo` |
| `PORT` | No | `3333` | Port the API listens on |
| `NODE_ENV` | No | `development` | `development`, `test` or `production`. In `production` the session cookie is `Secure` |
| `WEB_URL` | No | `http://localhost:5173` | Web app URL, used to build the password reset link |
| `USER_OPENAPI` | Yes | — | Username to open the API docs (`/openapi`) |
| `PASSWORD_OPENAPI` | Yes | — | Password to open the API docs (`/openapi`) |

## Scripts

| Command | What it does |
| --- | --- |
| `bun dev` | Starts the API in watch mode |
| `bun start` | Starts the API |
| `bun run db:generate` | Creates a migration from `src/modules/shared/database/schema.ts` |
| `bun run db:migrate` | Applies pending migrations |
| `bun run db:studio` | Opens Drizzle Studio to browse the database |
| `bun run test` | Runs all tests (unit, integration and e2e) |
| `bun run test:unit` | Unit tests only (no database) |
| `bun run test:integration` | Repository tests against the test database |
| `bun run test:e2e` | Route tests against the test database |

## Structure

```
src/
├── app.ts              Creates the Elysia app and registers the modules
├── index.ts            Starts the server (app.listen) and handles shutdown
├── env.ts              Environment variables (validated with Zod on startup)
└── modules/
    ├── shared/
    │   ├── shared.module.ts    Global plugins (error handler)
    │   ├── database/           Drizzle connection, schema and shared queries
    │   ├── docs/               OpenAPI docs (texts in pt-BR) protected by Basic Auth
    │   ├── errors/             AppError, error codes, error handler
    │   ├── helpers/            Calendar/timezone, week progress, rate limiter, mailer, user presenter
    │   └── interfaces/         Endpoint response interfaces
    ├── auth/           Sign up, sign in, sign out, password reset, auth guard
    ├── users/          Signed-in user (/me)
    ├── goals/          Goals CRUD, mark and undo completions
    └── week/           Current week screen data
```

Every module has the same layout:

```
modules/<context>/
├── <context>.module.ts           Elysia plugin: creates the instances and registers the routes
├── controllers/                  Routes: validate input (Zod), build command/query, call handler, API docs
├── commands/                     Data for write use cases
├── queries/                      Data for read use cases
├── handlers/                     One per command/query: runs the use case and its business rules
├── services/
│   └── <context>-shared.service.ts   Business rules shared by the module handlers
├── interfaces/
│   └── <context>.interface.ts        Repository contract
├── repositories/
│   └── <context>.repository.ts       Database access (Drizzle), implements the interface
└── schemas/
    └── <context>.schemas.ts          Zod schemas for the request input (and DTO types)
```

The `auth` module also has `guards/auth.guard.ts`: it reads the session cookie and gives the routes the signed-in `user` and the current `calendar` week. `users` and `week` only read data, so they have no commands.

Request flow:

```
Controller → Command / Query → Handler → Service → Repository → Database
```

Repositories, services and handlers are classes, NestJS style, with dependencies passed through the constructor. Details in [`AGENTS.md`](AGENTS.md).

## Tests

Tests live in `test/`, outside `src`, grouped by module and type (`test/<context>/unit|integration|e2e`). Integration and e2e tests use a separate database, `ritmo_test`, created and migrated automatically on the local Postgres and emptied after each test. Your development data in `ritmo` is never touched.

```bash
docker compose up -d
bun run test
```

Details and conventions in [`AGENTS.md`](AGENTS.md#tests).

## Database

Tables (see `src/modules/shared/database/schema.ts`):

| Table | Stores |
| --- | --- |
| `users` | Name, email and timezone |
| `accounts` | Sign-in methods (password or Google) |
| `sessions` | Active logins (token hash only) |
| `password_reset_tokens` | "Forgot password" links (1 hour, single use) |
| `goals` | Goal title and how many times per week (1 to 7) |
| `goal_completions` | Each time a goal was marked as done (one per goal per day) |

## Endpoints

All routes are under `/api`. Protected routes need the `ritmo_session` cookie, set by sign up and sign in. Send the browser timezone in the `X-Timezone` header (e.g. `America/Sao_Paulo`).

| Method | Route | Auth | What it does |
| --- | --- | --- | --- |
| `POST` | `/api/auth/sign-up` | — | Create an account |
| `POST` | `/api/auth/sign-in` | — | Sign in |
| `POST` | `/api/auth/sign-out` | ✅ | Sign out |
| `POST` | `/api/auth/password/forgot` | — | Request a password reset link |
| `GET` | `/api/auth/password/reset/:token` | — | Validate a reset link |
| `POST` | `/api/auth/password/reset` | — | Set a new password |
| `GET` | `/api/me` | ✅ | Signed-in user |
| `GET` | `/api/week` | ✅ | Current week: summary, goals and history |
| `GET` | `/api/goals` | ✅ | List goals |
| `POST` | `/api/goals` | ✅ | Create a goal |
| `PATCH` | `/api/goals/:goalId` | ✅ | Update a goal |
| `DELETE` | `/api/goals/:goalId` | ✅ | Delete a goal |
| `POST` | `/api/goals/:goalId/completions` | ✅ | Mark a goal as done today |
| `DELETE` | `/api/goals/:goalId/completions/:completionId` | ✅ | Undo a completion |

Errors always come as `{ "code": "...", "message": "..." }` (e.g. `GOAL_TITLE_TAKEN`, `ALREADY_DONE_TODAY`).

In development the password reset email is printed in the API logs.

## Documentation

| Where | What |
| --- | --- |
| [`/openapi`](http://localhost:3333/openapi) | Interactive API docs (Scalar), in pt-BR, generated from the routes. Asks for `USER_OPENAPI` / `PASSWORD_OPENAPI` |
| [`/openapi/json`](http://localhost:3333/openapi/json) | OpenAPI spec (import into Postman or Insomnia). Same credentials |
| [elysiajs.com](https://elysiajs.com) | Elysia docs |
| [orm.drizzle.team](https://orm.drizzle.team) | Drizzle ORM docs |
| [zod.dev](https://zod.dev) | Zod docs |
| [bun.sh/docs](https://bun.sh/docs) | Bun docs |
| [`AGENTS.md`](AGENTS.md) | Rules and conventions for working on this API |
