# AGENTS.md — API

Rules for `apps/api`. The root `AGENTS.md` rules also apply here.

## README

- `apps/api/README.md` is written in **pt-BR** and must stay **short and easy to read**: what the API is, stack, how to run it from a fresh clone (local services, migrations, seed and Mailpit), how to build and run the Docker image, environment variables, scripts, sample data, troubleshooting and links.
- Architecture, project structure, database model, API contract, tests and the internal Docker details (image stages, `.dockerignore`, build context) live in **this file**, not in the README.
- After every change, check whether the README is still accurate (setup steps, environment variables, scripts, links).
- If it needs an update, make it and **tell the user** what changed in the README and why.
- If it does not need an update, say nothing about it.

## Stack

- Runtime: Bun
- HTTP: Elysia
- Validation: Zod
- Database: PostgreSQL with Drizzle ORM (`postgres` driver)
- Migrations: drizzle-kit

## Commands

```bash
bun dev                # start the API in watch mode
bun run db:generate    # generate a migration from the Drizzle schema
bun run db:migrate     # apply migrations
bun run db:studio      # open Drizzle Studio
bun run db:seed        # create the sample user (steve@email.com) with the Figma data; skips if it exists
docker compose up -d --wait postgres mailpit   # start the local services (Postgres and Mailpit)
```

## Environment variables

Validated with Zod in `src/env.ts`. An invalid or missing required value prints the fields and stops the process. The template is `.env.example`.

| Variable                                                      | Default                     | Notes                                                                 |
| ------------------------------------------------------------- | --------------------------- | --------------------------------------------------------------------- |
| `DATABASE_URL`                                                | —                           | Required. Also read by `drizzle.config.ts` for the migrations         |
| `PORT`                                                        | `3333`                      |                                                                       |
| `NODE_ENV`                                                    | `development`               | `development`, `test` or `production`                                 |
| `WEB_URL`                                                     | `http://localhost:5173`     | Base of the links sent by email and of the Google redirects           |
| `USER_OPENAPI`, `PASSWORD_OPENAPI`                            | —                           | Required. Basic Auth of `/docs`                                       |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`                     | empty                       | Required in production. Without `SMTP_HOST`, emails are only logged   |
| `SMTP_PORT`, `SMTP_SECURE`, `SMTP_FROM`                       | `587`, `false`, `Ritmo <no-reply@ritmo.app>` |                                                      |
| `TRUST_PROXY`                                                 | `false`                     | `true` only when the API is reachable only through a proxy (the web server). The rate limits then use the last `X-Forwarded-For` entry |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | empty                   | All three or none                                                     |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT` | `postgres`, `postgres`, `ritmo`, `5432` | Read only by `compose.yml`, not by the API                   |
| `TEST_DATABASE_URL`                                           | `…/ritmo_test`              | Read only by the tests (`test/setup/preload.ts`); the database name must end in `_test` |

## Project structure

```
apps/api/
├── src/
│   ├── app.ts                  Creates the Elysia app: docs, shared plugins, /health and the modules under /api
│   ├── index.ts                Starts the server (app.listen) and closes the database on SIGINT/SIGTERM
│   ├── env.ts                  Environment variables validated with Zod (the app fails on startup if invalid)
│   └── modules/
│       ├── shared/
│       │   ├── shared.module.ts            Global plugins (request logger, error handler, body guard)
│       │   ├── database/
│       │   │   ├── index.ts                Drizzle instance (db), postgres client and Database type
│       │   │   ├── schema.ts               Tables, enums, indexes, checks and relations
│       │   │   └── seed.ts                 db:seed: sample user steve@email.com with the Figma data
│       │   ├── openapi/                    docs.ts (OpenAPI with Scalar in pt-BR at /docs, protected by Basic Auth),
│       │   │                               responses.ts (response builders) and examples.ts (sample payloads)
│       │   ├── http/                       body-guard.ts (JSON only, 100 KB) and request-logger.ts (non-2xx requests)
│       │   ├── nodemailer/                 IMailerAdapter and MailerAdapter (SMTP; without SMTP_HOST it only logs)
│       │   ├── errors/
│       │   │   ├── app-error.ts            AppError and the ErrorCode union
│       │   │   ├── error-handler.ts        Global onError: AppError, validation, 404 and 500
│       │   │   └── database-error.ts       isUniqueViolation(error, constraint)
│       │   └── helpers/
│       │       └── calendar.ts             Timezone parsing, local date, week (Sunday to Saturday)
│       ├── auth/                   Sign up, sign in, sign out, password reset, Google sign-in, sessions, auth guard (guards/)
│       │   ├── adapters/           google-oauth.adapter.ts (authorization URL, code exchange, id_token checks)
│       │   ├── templates/          recovery-password.template.ts (password reset email)
│       │   └── helpers/            rate-limiter.ts (in-memory fixed window), client-ip.ts, pkce.ts, google-flow-cookie.ts
│       ├── users/                  GET /me
│       │   └── helpers/            user-presenter.ts (presentUser, getInitials), also used by auth
│       ├── goals/                  Goals CRUD, mark and undo completions
│       │   └── helpers/            week-progress.ts (summarizeWeek), also used by week
│       └── week/                   GET /week
├── test/                       Tests by module and type (see Tests)
├── drizzle/                    Generated SQL migrations and their snapshots
├── Dockerfile                  API image
├── Dockerfile.dockerignore     Ignore rules for the build (context is the repo root)
├── compose.yml                 Local services: Postgres and Mailpit
├── drizzle.config.ts           drizzle-kit config (schema path, migrations folder, DATABASE_URL)
├── bunfig.toml                 Test preload
├── .env.example                Environment variables template
└── package.json                Scripts and dependencies
```

### Modules and their use cases

| Module  | Prefix       | Commands                                                                        | Queries                | Extra                                       |
| ------- | ------------ | ------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------- |
| `auth`  | `/api/auth`  | `sign-up`, `sign-in`, `sign-out`, `forgot-password`, `reset-password`, `start-google-sign-in`, `google-callback` | `validate-reset-token` | `guards/auth.guard.ts`, exports `authGuard` and `signUpLimiter` |
| `users` | `/api/me`    | —                                                                               | `get-me`               | —                                           |
| `goals` | `/api/goals` | `create-goal`, `update-goal`, `delete-goal`, `complete-goal`, `undo-completion` | `list-goals`           | —                                           |
| `week`  | `/api/week`  | —                                                                               | `get-week`             | —                                           |

## Architecture

The API is organized **by feature modules**, NestJS style, with commands and queries.

Modules: `auth`, `users`, `goals`, `week`, plus `shared`.

### Request flow

```
Controller → Command / Query → Handler → Service → Repository → Database
                                       └──────────→ Repository
```

1. The **controller** receives the request, validates the input with Zod, builds the **command** (write) or **query** (read) and passes it to its **handler**.
2. The **handler** orchestrates the use case: applies business rules, calls the module **service** and/or the **repository**, and returns the result.
3. The **repository** is the only layer that talks to the database.

### Module layout

```
modules/<context>/
├── <context>.module.ts
├── controllers/
│   └── <action>.controller.ts
├── commands/
│   └── <action>.command.ts
├── queries/
│   └── <action>.query.ts
├── handlers/
│   └── <action>.handler.ts
├── services/
│   └── <context>-shared.service.ts
├── interfaces/
│   └── <context>.interface.ts
├── helpers/
│   └── <name>.ts
├── repositories/
│   └── <context>.repository.ts
└── schemas/
    └── <context>.schemas.ts
```

### Layers

| Layer                              | Responsibility                                                                                                                                                                                      | Can call                 | Must not                                                           |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------ |
| **Module** (`<context>.module.ts`) | Elysia plugin with `name` and `prefix`. Creates the repository, service and handler instances and registers the controllers.                                                                        | Everything in the module | Contain logic                                                      |
| **Controller**                     | Receives the request, validates the input with the Zod schemas, reads what only HTTP knows (headers, cookies, client IP), builds the command/query, calls the handler and turns the result into the response (status, cookies, redirects). Holds the endpoint docs (`detail`: summary, tags, responses). | Handler                  | Contain business rules (rate limits, state checks, presenting entities) or touch the repository |
| **Command**                        | Data for a **write** use case (create, update, delete). Only data: a class with `readonly` fields, built by the controller.                                                                         | —                        | Contain logic or call anything                                     |
| **Query**                          | Data for a **read** use case. Same rules as a command.                                                                                                                                              | —                        | Contain logic or call anything                                     |
| **Handler**                        | One per command/query, and every handler receives one (`execute(command)` or `execute(query)`), even when it carries a single field. Orchestrates the use case, applies its business rules (including rate limits) and returns response-ready data (`presentUser`). | Service, Repository      | Know about HTTP (status, cookies, headers) or call another handler |
| **Service**                        | **One per module**: `<context>-shared.service.ts`. Business rules used by more than one handler of the module, and the `AppError` factories they share (`goalNotFound`, `goalTitleTaken`, `resetTokenExpired`, `tooManyAttempts`). A rule used by a single handler stays in that handler. | Repository               | Be called by the controller                                        |
| **Interface**                      | **One per module**: `<context>.interface.ts`. The repository contract.                                                                                                                              | —                        | —                                                                  |
| **Repository**                     | The only layer that touches the database (Drizzle). Implements the module interface correctly.                                                                                                      | Database                 | Contain business rules                                             |
| **Schemas**                        | Zod schemas for the request input. Their inferred types are the DTOs. Only API-only schemas (route params) live here; body schemas are imported from `@ritmo/schemas`.                              | —                        | —                                                                  |

### Validation

- **Input shape** (required fields, types, sizes, formats): Zod schemas in `schemas/<context>.schemas.ts`, applied in the controller (`body`, `params`, `query`).
- Body schemas, error codes and response types live in `packages/schemas` (`@ritmo/schemas`) and are shared with the web app. Their error messages are pt-BR text shown to the user. Change them there, never copy them into the API.
- Import those straight from `@ritmo/schemas`. Never add a local file that only re-exports from it.
- **Business rules** (duplicated title, one completion per day, ownership): handler or service, throwing `AppError`.
- When a DTO is needed, export the schema type: `export type CreateGoalDto = z.infer<typeof createGoalSchema>`.

### Classes and dependency injection

Repositories, services and handlers are **classes**, NestJS style. Dependencies come through the constructor and are typed by interfaces when possible. There is no DI container: the module file creates the instances.

```ts
export class CreateGoalCommand {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
    readonly title: string,
    readonly weeklyFrequency: number,
  ) {}
}
```

```ts
export interface IGoalsRepository {
  findByTitle(userId: string, title: string, ignoreGoalId?: string): Promise<Goal | undefined>;
  create(userId: string, data: CreateGoalDto): Promise<Goal>;
}
```

```ts
export class GoalsRepository implements IGoalsRepository {
  constructor(private readonly database: Database) {}

  async create(userId: string, data: CreateGoalDto) {
    const [goal] = await this.database
      .insert(goals)
      .values({ userId, ...data })
      .returning();
    return goal;
  }
}
```

```ts
export class GoalsSharedService {
  constructor(private readonly goalsRepository: IGoalsRepository) {}

  async ensureTitleAvailable(userId: string, title: string, ignoreGoalId?: string) {
    const existing = await this.goalsRepository.findByTitle(userId, title, ignoreGoalId);
    if (existing) throw goalTitleTaken(title);
  }

  rethrowTitleConflict(error: unknown, title: string): never {
    if (isUniqueViolation(error, GOAL_TITLE_CONSTRAINT)) throw goalTitleTaken(title);
    throw error;
  }
}
```

```ts
export class CreateGoalHandler {
  constructor(
    private readonly goalsRepository: IGoalsRepository,
    private readonly goalsSharedService: GoalsSharedService,
  ) {}

  async execute(command: CreateGoalCommand) {
    const title = command.title.trim();

    await this.goalsSharedService.ensureTitleAvailable(command.userId, title);

    const goal = await this.goalsRepository
      .create(command.userId, { title, weeklyFrequency: command.weeklyFrequency })
      .catch((error) => this.goalsSharedService.rethrowTitleConflict(error, title));

    return this.goalsSharedService.buildGoalResult(command.userId, goal.id, command.week);
  }
}
```

```ts
export const createGoalController = (handler: CreateGoalHandler, authGuard: AuthGuard) =>
  new Elysia({ name: "goals.create" }).use(authGuard).post(
    "",
    async ({ user, calendar, body, status }) => {
      const command = new CreateGoalCommand(user.id, calendar, body.title, body.weeklyFrequency);
      return status(201, await handler.execute(command));
    },
    {
      parse: "json",
      body: createGoalSchema.meta({ examples: [{ title: "Meditar", weeklyFrequency: 5 }] }),
      detail: {
        summary: "Cadastrar meta",
        description: ["Cadastra uma nova meta.", "", "**Requer login** (cookie `ritmo_session`).", "..."].join("\n"),
        tags: ["Metas"],
        responses: {
          201: jsonResponse("Meta criada", { goal: exampleGoal, summary: exampleSummary }),
          409: errorResponse("Nome já usado em outra meta", { code: "GOAL_TITLE_TAKEN", ... }),
          422: validationError("title", "Dê um nome para a meta."),
          ...sessionErrors,
          ...bodyErrors,
        },
      },
    },
  );
```

```ts
const goalsRepository = new GoalsRepository(db);
const goalsSharedService = new GoalsSharedService(goalsRepository);

export const goalsModule = new Elysia({ name: "goals", prefix: "/goals" }).use(
  createGoalController(new CreateGoalHandler(goalsRepository, goalsSharedService), authGuard),
);
```

### Shared

`modules/shared` holds what every module uses and is **not** about authentication:

```
modules/shared/
├── shared.module.ts        Global plugins (request logger, error handler, body guard), registered in src/app.ts
├── database/
│   ├── index.ts            Drizzle instance (db) and Database type
│   ├── schema.ts           Tables, indexes and relations
│   └── seed.ts             db:seed: sample user steve@email.com with the Figma data
├── openapi/                OpenAPI docs plugin, protected by Basic Auth (USER_OPENAPI / PASSWORD_OPENAPI), response builders and sample payloads
├── errors/                 AppError, ErrorCode, error handler, database error helpers
├── http/                   body-guard.ts (JSON only, 100 KB limit), request-logger.ts (one JSON line per non-2xx request)
├── nodemailer/             IMailerAdapter and MailerAdapter (SMTP)
└── helpers/                Calendar and timezone
```

`shared` must not hold queries about a business context. A query belongs to the repository of its context; another module that needs it receives that repository (typed by a `Pick` of its interface) through the constructor.

Helpers follow the same rule: a helper lives in the module it belongs to (`<context>/helpers/`). It goes to `shared/helpers` only when it is generic (no business context) and used by more than one module. Response types and `CalendarWeek` come from `@ritmo/schemas`.

Authentication code (sessions, password hashing, auth guard) lives in the `auth` module:

- `auth/guards/auth.guard.ts` resolves `user`, `session` and `calendar` (current week in the user timezone) for protected routes, and keeps `users.timezone` in sync with the `X-Timezone` header.
- `auth.module.ts` exports `authGuard`; other modules import it and pass it to their controllers.

### Controllers

- A controller is a function that receives its handler (and `authGuard` when the route is protected) and returns an Elysia plugin with one route.
- Root routes of a module use an empty path (`""`), so the docs show `/api/goals` and not `/api/goals/`.
- Every route has `detail` with `summary`, `description` and `tags` for the OpenAPI docs at `/docs`.
- The OpenAPI texts (`summary`, `description`, tag names and the API description) are written in **pt-BR**, because they are read by people in the docs page. Code identifiers stay in English.
- Every `description` follows the same layout, written as an array of lines joined with `"\n"`: one sentence about what the route does → `**Requer login**` (protected routes) → `**Regras**` → `**Resposta**` (fields, when useful) → `**Respostas**` (each status with its error code).
- Tags in use: `Autenticação`, `Usuários`, `Metas`, `Semana`, `Saúde`. A new tag must also be listed in `shared/openapi/docs.ts`.
- Every route lists **all** its possible responses in `detail.responses`, built with the helpers of `shared/openapi/responses.ts`: `jsonResponse` (success body with an example), `emptyResponse` (`204`), `redirectResponse` (`302`), `errorResponse` (one example per error `code`), `validationError`, `sessionErrors` (protected routes), `bodyErrors` (`400`, `413` and `415`, for routes with a body) and `goalNotFound` / `invalidId`. Sample payloads come from `shared/openapi/examples.ts`. The example messages are the real `AppError` messages.
- A route with a body declares `parse: "json"` and an example: `body: createGoalSchema.meta({ examples: [{ ... }] })`. Without `parse: "json"`, the global parser of `body-guard.ts` hides the body schema from the docs.
- `detail.responses` only documents; it does not validate the response. The `description` keeps the same list in text (`**Respostas**`).
- `test/shared/e2e/openapi.test.ts` fails when a route has no documented responses or a body has no example.
- `/docs` and `/docs/json` require Basic Auth with `USER_OPENAPI` and `PASSWORD_OPENAPI`. API routes are not affected.

## API contract

All routes are under `/api`, except `/health` and the docs (`/docs`, `/docs/json`).

- **Session**: sign up and sign in set the `ritmo_session` cookie (`httpOnly`, `SameSite=Lax`, `Secure` in production, 30 days). Protected routes use `authGuard` and return `401 UNAUTHORIZED` (no cookie) or `401 SESSION_EXPIRED`.
- **Timezone**: the client sends `X-Timezone` (IANA name). The guard validates it, updates `users.timezone` when it changes and builds the `calendar` week.
- **Responses**: always a JSON object (never a top-level array), camelCase keys, UUID v7 ids, days as `YYYY-MM-DD` in the user timezone and moments as ISO 8601 UTC. `204` has no body.
- **Errors**: `{ "code": ErrorCode, "message": string, ...details }`. The client decides the text from `code`; `message` is for developers, in English.
- **Validation**: `422 VALIDATION_ERROR` with `fields: [{ path, message }]` (`path` is `root` for object-level rules). The submitted values are never echoed back.
- **Malformed body**: `400 INVALID_JSON`.
- **JSON only**: a request with a body must send `Content-Type: application/json`, otherwise `415 UNSUPPORTED_MEDIA_TYPE`. Requests without a body (for example marking a goal) need no content type.
- **Body size**: at most 100 KB (`MAX_BODY_BYTES`), with or without `Content-Length`, otherwise `413 PAYLOAD_TOO_LARGE`. Bun also rejects anything over 200 KB before it reaches the app.
- **Logs**: each request that does not end in `2xx` is logged as one JSON line (`method`, `path`, `status`, `durationMs`). Successful requests, `/health` and tests are not logged (see `.docs/trade-offs.md`, TO-03).
- **Google sign-in** (hand-made OAuth 2.0 + OpenID Connect, no library): `GET /api/auth/google` stores `state`, `code_verifier` and `nonce` in the `ritmo_google_oauth` cookie (`httpOnly`, path `/api/auth/google`, 10 minutes) and redirects with a S256 code challenge. The callback checks `state`, exchanges the code with the verifier and validates the `id_token` claims (`iss`, `aud`, `exp`, `nonce`, `email_verified`); the token comes straight from Google's token endpoint over TLS, so its signature is not checked again. A linked Google account signs in; a verified email that already has a password account gets Google linked to it; a new email gets a passwordless account. Disabled when `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_REDIRECT_URI` are all empty (the button then redirects to `google_failed`); setting only some of them stops the API on startup.
- **Rate limits** (in memory, per process, applied in the handlers): sign in 5 per 15 min per IP + email, sign up 10 per hour per IP, password reset 1 per 60 s per email. The controller resolves the IP and passes it in the command: the connection IP, or the last `X-Forwarded-For` entry when `TRUST_PROXY=true` (`auth/helpers/client-ip.ts`).

| Method   | Route                                          | Login | Success                                                                     | Errors                                                                               |
| -------- | ---------------------------------------------- | ----- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `GET`    | `/health`                                      | —     | `200 { status: "ok" }` (runs `select 1` on the database)                    | `503 { status: "unavailable" }`                                                      |
| `POST`   | `/api/auth/sign-up`                            | —     | `201 { user }`                                                              | `409 EMAIL_TAKEN`, `429 TOO_MANY_ATTEMPTS`, `422`                                    |
| `POST`   | `/api/auth/sign-in`                            | —     | `200 { user }`                                                              | `401 INVALID_CREDENTIALS`, `409 GOOGLE_ONLY_ACCOUNT`, `429 TOO_MANY_ATTEMPTS`, `422` |
| `POST`   | `/api/auth/sign-out`                           | ✅    | `204`                                                                       | `401`                                                                                |
| `POST`   | `/api/auth/password/forgot`                    | —     | `202 { resendAvailableAt }`                                                 | `429 RESEND_COOLDOWN`, `503 EMAIL_DELIVERY_FAILED`, `422`                            |
| `GET`    | `/api/auth/password/reset/:token`              | —     | `200 { email }`                                                             | `410 RESET_TOKEN_EXPIRED`                                                            |
| `POST`   | `/api/auth/password/reset`                     | —     | `204`                                                                       | `410 RESET_TOKEN_EXPIRED`, `422`                                                     |
| `GET`    | `/api/auth/google`                             | —     | `302` to Google (state, PKCE and nonce in a 10-minute cookie)               | `302` to `/entrar?error=google_failed`                                               |
| `GET`    | `/api/auth/google/callback`                    | —     | `302` to `/` with `ritmo_session`                                           | `302` to `/entrar?error=google_cancelled` or `google_failed`                         |
| `GET`    | `/api/me`                                      | ✅    | `200 { user }`                                                              | `401`                                                                                |
| `GET`    | `/api/week`                                    | ✅    | `200 { today, weekStart, weekEnd, nextWeekStart, summary, goals, history }` | `401`                                                                                |
| `GET`    | `/api/goals`                                   | ✅    | `200 { summary: { goalsCount, totalWeeklyFrequency }, goals }`              | `401`                                                                                |
| `POST`   | `/api/goals`                                   | ✅    | `201 { goal, summary }`                                                     | `409 GOAL_TITLE_TAKEN`, `422`, `401`                                                 |
| `PATCH`  | `/api/goals/:goalId`                           | ✅    | `200 { goal, summary }`                                                     | `404 GOAL_NOT_FOUND`, `409 GOAL_TITLE_TAKEN`, `422`, `401`                           |
| `DELETE` | `/api/goals/:goalId`                           | ✅    | `204`                                                                       | `404 GOAL_NOT_FOUND`, `401`                                                          |
| `POST`   | `/api/goals/:goalId/completions`               | ✅    | `201 { completion, goal, summary }`                                         | `404 GOAL_NOT_FOUND`, `409 ALREADY_DONE_TODAY`, `409 GOAL_ALREADY_COMPLETED`, `401`  |
| `DELETE` | `/api/goals/:goalId/completions/:completionId` | ✅    | `200 { goal, summary }`                                                     | `404 COMPLETION_NOT_FOUND`, `422 COMPLETION_NOT_IN_CURRENT_WEEK`, `401`              |

## Conventions

- File names: kebab-case with the layer as suffix (`create-goal.handler.ts`, `goals.repository.ts`).
- Class names: PascalCase with the layer as suffix (`CreateGoalHandler`, `GoalsRepository`, `GoalsSharedService`, `CreateGoalCommand`).
- Interfaces implemented by a class start with `I`: `I<Context>Repository` in `interfaces/<context>.interface.ts`, `IMailerAdapter` in `shared/nodemailer/interfaces`.
- Elysia plugins always have a unique `name`, so they are not registered twice.
- Routes are prefixed with `/api` and follow `.docs/casos-de-uso.md` (paths, status codes and error codes).
- Errors: handlers and services throw `AppError(code, status, message, details?)`; the shared error handler (`error instanceof AppError`) turns it into `{ "code": "...", "message": "...", ...details }`. New codes are added to `ErrorCode`. Never return raw database errors.
- Modules that only read data (`users`, `week`) have no commands.
- IDs are UUID v7 generated with `Bun.randomUUIDv7()`.
- Dates: store `timestamptz`; compute "today" and the week (Sunday to Saturday) with the user timezone.
- Authentication is implemented by hand (no auth libraries): argon2id with `Bun.password`, session and reset tokens stored only as SHA-256 hashes.

## Database model

PostgreSQL 17 with Drizzle ORM. `src/modules/shared/database/schema.ts` is the single source of truth; migrations in `drizzle/` are generated from it.

### Diagram

```mermaid
erDiagram
    users ||--o{ accounts : "signs in with"
    users ||--o{ sessions : "has"
    users ||--o{ password_reset_tokens : "requests"
    users ||--o{ goals : "owns"
    goals ||--o{ goal_completions : "is marked in"
    users ||--o{ goal_completions : "marks"
```

### Tables

**`users`**

| Column                     | Type          | Rules                                                                       |
| -------------------------- | ------------- | --------------------------------------------------------------------------- |
| `id`                       | `uuid` PK     | UUID v7 generated by the API                                                |
| `name`                     | `text`        | Not null. Used for the avatar initials                                      |
| `email`                    | `text`        | Not null, **unique** (`users_email_unique`). Always stored in lowercase     |
| `timezone`                 | `text`        | Not null, default `America/Sao_Paulo`. Updated from the `X-Timezone` header |
| `created_at`, `updated_at` | `timestamptz` | `updated_at` is refreshed on every update                                   |

**`accounts`**: how a user signs in.

| Column                     | Type                 | Rules                                                                        |
| -------------------------- | -------------------- | ---------------------------------------------------------------------------- |
| `id`                       | `uuid` PK            |                                                                              |
| `user_id`                  | `uuid` FK → `users`  | `on delete cascade`                                                          |
| `provider`                 | enum `auth_provider` | `password` or `google`                                                       |
| `provider_account_id`      | `text`               | The email for `password`, the Google `sub` for `google`                      |
| `password_hash`            | `text` null          | argon2id. Check `accounts_password_hash_ck`: present **only** for `password` |
| `created_at`, `updated_at` | `timestamptz`        |                                                                              |

Unique: `(provider, provider_account_id)` and `(user_id, provider)` (one account per provider per user).

**`sessions`**

| Column       | Type                | Rules                                                                     |
| ------------ | ------------------- | ------------------------------------------------------------------------- |
| `id`         | `uuid` PK           |                                                                           |
| `user_id`    | `uuid` FK → `users` | `on delete cascade`, indexed                                              |
| `token_hash` | `text`              | **Unique**. SHA-256 of the cookie token; the token itself is never stored |
| `expires_at` | `timestamptz`       | 30 days after creation                                                    |
| `created_at` | `timestamptz`       |                                                                           |

**`password_reset_tokens`**

| Column       | Type                | Rules                                           |
| ------------ | ------------------- | ----------------------------------------------- |
| `id`         | `uuid` PK           |                                                 |
| `user_id`    | `uuid` FK → `users` | `on delete cascade`                             |
| `token_hash` | `text`              | **Unique**. SHA-256 of the token sent by email  |
| `expires_at` | `timestamptz`       | 1 hour after creation                           |
| `used_at`    | `timestamptz` null  | Set when used or when a newer link is requested |
| `created_at` | `timestamptz`       | Index `(user_id, created_at)`                   |

**`goals`**

| Column                     | Type                | Rules                                                                                                                                   |
| -------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                       | `uuid` PK           |                                                                                                                                         |
| `user_id`                  | `uuid` FK → `users` | `on delete cascade`                                                                                                                     |
| `title`                    | `text`              | Not blank (`goals_title_not_blank_ck`). **Unique per user, case-insensitive**: index `goals_user_title_uq` on `(user_id, lower(title))` |
| `weekly_frequency`         | `smallint`          | Check `goals_weekly_frequency_ck`: between 1 and 7                                                                                      |
| `created_at`, `updated_at` | `timestamptz`       | Goals are listed by `created_at`                                                                                                        |

**`goal_completions`**: each time a goal was marked as done.

| Column         | Type                | Rules                                                        |
| -------------- | ------------------- | ------------------------------------------------------------ |
| `id`           | `uuid` PK           |                                                              |
| `goal_id`      | `uuid` FK → `goals` | `on delete cascade`: deleting a goal deletes its completions |
| `user_id`      | `uuid` FK → `users` | `on delete cascade`. Denormalized to query the week by user  |
| `completed_on` | `date`              | Local day of the user (in `users.timezone`)                  |
| `completed_at` | `timestamptz`       | Exact moment, shown as "às 19:05"                            |

Unique `goal_completions_goal_day_uq` on `(goal_id, completed_on)`: **at most one completion per goal per day**, even with double clicks or two devices. Index `(user_id, completed_on)` for the week queries.

### Derived data (not stored)

| Value            | How it is computed                                                                                                                                                               |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Week             | Sunday to Saturday around "today" in the user timezone (`helpers/calendar.ts`)                                                                                                   |
| `completedCount` | Completions of the goal with `completed_on` inside the week                                                                                                                      |
| `doneToday`      | A completion exists with `completed_on = today`                                                                                                                                  |
| `isCompleted`    | `completedCount >= weekly_frequency`                                                                                                                                             |
| Week summary     | `completed = Σ min(completedCount, weekly_frequency)`, `total = Σ weekly_frequency`, `percentage = round(completed / total × 100)`, `isClosed = total > 0 && completed >= total` |

The per-goal progress query belongs to the `goals` context: `GoalsRepository.findProgress`. The `week` module reads it through `GoalsProgressReader` (`Pick<IGoalsRepository, "findProgress">`), injected into `WeekSharedService`, so the query exists in one place only.

### Rules

- The Drizzle schema is the only place where tables are defined.
- Every schema change: edit `schema.ts` → `bun run db:generate` → review the SQL in `drizzle/` → `bun run db:migrate`. Never edit a generated migration by hand.
- Migrations are idempotent: drizzle-kit records applied ones in `drizzle.__drizzle_migrations` and only applies pending ones.
- Constraints that protect business rules live in the database too (unique indexes, checks, cascades). Handlers check first to return a friendly error; the constraint is the safety net for races (see `isUniqueViolation`).
- Deleting a goal is a hard delete with cascade. There is no soft delete.

## Docker

| File                      | Role                                                                                                                                                                                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Dockerfile`              | Two stages on `oven/bun:1.3-alpine`: install dependencies from the root `bun.lock` (`--frozen-lockfile --filter api`), then copy `packages/schemas`, `src/`, `drizzle/` and configs. Runs as the non-root `bun` user, exposes `3333`, healthcheck on `/health` |
| `Dockerfile.dockerignore` | Used because the context is the repo root: excludes `node_modules`, `.env`, `.git`, docs, `apps/web` (except its `package.json`, needed by the frozen lockfile), `apps/api/docker` and `apps/api/test`                                                         |
| `compose.yml`             | Local services: `postgres` (healthcheck, data in `./docker/pgdata`) and `mailpit` (SMTP on `1025`, UI on `8025`)                                                                                                                                                                          |

- The build context is the **repo root** (`dockerfile: apps/api/Dockerfile`), so the image uses the monorepo `bun.lock` and the `@ritmo/schemas` workspace. Build it from the repo root: `docker build -f apps/api/Dockerfile -t ritmo-api:local .`.
- A new workspace the API depends on must be copied in the `Dockerfile` (its `package.json` in the `deps` stage and its sources in the `runner` stage).
- The image runs `bun src/index.ts` and does not apply migrations; run `bun run db:migrate` against the target database before starting it.
- `compose.yml` holds only the local services. The API itself runs with Bun (`bun dev`) and reaches them on `localhost` (`DATABASE_URL`, and `SMTP_HOST=localhost`, `SMTP_PORT=1025`, `SMTP_USER=admin`, `SMTP_PASSWORD=admin` for Mailpit).

## Tests

Tests live **outside `src`**, in `apps/api/test`, grouped by module and then by type (unit, integration, e2e).

### Folder layout

```
test/
├── setup/
│   ├── preload.ts            Forces the test env (DATABASE_URL → ritmo_test). Loaded by bunfig.toml
│   ├── test-database.ts      Creates the test database, runs migrations, truncates tables (useTestDatabase)
│   ├── test-client.ts        HTTP client over app.handle() that keeps the session cookie
│   ├── auth-session.ts       createSignedInClient(): signs up a new user and returns a signed-in client
│   ├── factories.ts          createUser / createGoal / createCompletion: insert data straight into the test database
│   ├── calendar-fixture.ts   Fixed week (testWeek, yesterday, previousWeekDay) for unit tests
│   └── mailer-spy.ts         Captures sent emails (e.g. the password reset token)
├── mocks/
│   └── in-memory-<context>.repository.ts   Fake repository implementing the module interface
├── shared/
│   ├── unit/                 Pure helpers
│   └── e2e/                  Global HTTP behaviour (body guard, logs)
└── <context>/
    ├── unit/                 Handlers and services with the in-memory repository. No database
    ├── integration/          Repositories against the real test database
    └── e2e/                  HTTP routes (app.handle) against the real test database
```

### Current map

| Module   | Unit                                                                                                                                            | Integration        | E2E                                                                                           |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------- |
| `auth`   | `auth-shared.service`, `sign-up`, `sign-in`, `sign-out`, `forgot-password`, `validate-reset-token`, `reset-password` handlers, `google-sign-in`, `recovery-password.template`, `client-ip` | `auth.repository`  | `sign-up`, `sign-in`, `sign-out`, `password-reset`, `google-sign-in`                          |
| `shared` | `calendar`                                                                                                                                      | —                  | `http` (body guard and request logs), `openapi` (responses and body examples)                |
| `users`  | `users-shared.service`, `get-me.handler`, `user-presenter`                                                                                      | `users.repository` | `me`                                                                                          |
| `goals`  | `goals-shared.service`, `week-progress`, `list-goals`, `create-goal`, `update-goal`, `delete-goal`, `complete-goal`, `undo-completion` handlers | `goals.repository` | `list-goals`, `create-goal`, `update-goal`, `delete-goal`, `complete-goal`, `undo-completion` |
| `week`   | `week-shared.service`, `get-week.handler`                                                                                                       | `week.repository`  | `get-week`                                                                                    |

Mocks: `in-memory-auth`, `in-memory-users`, `in-memory-goals` and `in-memory-week` repositories, `in-memory-mailer.adapter` (captures sent emails) and `fake-google-oauth.client` (stands in for Google in the auth tests).

### Test types

| Type        | File                                                                             | Database | What it checks                                    |
| ----------- | -------------------------------------------------------------------------------- | -------- | ------------------------------------------------- |
| Unit        | `test/<context>/unit/<name>.handler.test.ts`, `<context>-shared.service.test.ts` | No       | Business rules and error codes                    |
| Integration | `test/<context>/integration/<context>.repository.test.ts`                        | Yes      | Queries, constraints, cascades, transactions      |
| E2E         | `test/<context>/e2e/<route-or-flow>.test.ts`                                     | Yes      | Status codes, response bodies, cookies, ownership |

### Templates

Unit test (handler with the in-memory repository):

```ts
describe("CreateGoalHandler", () => {
  let goalsRepository: InMemoryGoalsRepository;
  let handler: CreateGoalHandler;

  beforeEach(() => {
    goalsRepository = new InMemoryGoalsRepository();
    handler = new CreateGoalHandler(goalsRepository, new GoalsSharedService(goalsRepository));
  });

  it("should reject a title the user already has", async () => {
    goalsRepository.seedGoal("user-id", "Meditar");

    const promise = handler.execute(new CreateGoalCommand("user-id", testWeek, "meditar", 3));

    await expect(promise).rejects.toMatchObject({ code: "GOAL_TITLE_TAKEN", status: 409 });
  });
});
```

E2E test (real database, cleaned by `useTestDatabase`):

```ts
describe("POST /api/goals", () => {
  useTestDatabase();

  it("should create a goal and return the week summary", async () => {
    const { client } = await createSignedInClient();

    const response = await client.post("/api/goals", { title: "Meditar", weeklyFrequency: 5 });

    expect(response.status).toBe(201);
    expect(response.body.goal).toMatchObject({ title: "Meditar", completedCount: 0 });
  });
});
```

### Rules

- One `describe` per class or route (`describe("SignUpHandler")`, `describe("POST /api/auth/sign-up")`), one `it("should ...")` per behavior, written as arrange → act → assert.
- Unit tests build the handler in `beforeEach` with a new in-memory repository, so tests never share state.
- Integration and e2e tests call `useTestDatabase()` at the top of the `describe`: it creates and migrates `ritmo_test` once, and truncates every table before the file, after each test and at the end.
- Tests only run against a database whose name ends with `_test`; anything else throws before touching data. Override it with `TEST_DATABASE_URL`.
- Rate limiters keep state in memory during the run, so e2e tests that hit them use unique emails.
- Unit tests use the fixed `testWeek`; e2e tests compute the real week with `getCalendarWeek("America/Sao_Paulo")`.
- E2E tests create users through the API (`createSignedInClient`); use `factories.ts` only for data the API cannot create, such as completions from a previous week.
- Every module checks ownership in e2e: a second signed-in user must get `404` on the first user's data.
- Error assertions check `code` and `status`, never the message text.
- Test descriptions are in English. No comments in tests.

### Adding tests for a new module or route

1. Create `test/<context>/{unit,integration,e2e}`.
2. Add `test/mocks/in-memory-<context>.repository.ts` implementing `I<Context>Repository`.
3. Unit: one file per handler and one for `<context>-shared.service`.
4. Integration: one `<context>.repository.test.ts` covering queries and database constraints.
5. E2E: one file per route, including the `401` without session and the ownership `404`.
6. Update the **Current map** above.

### Commands

The local Postgres must be running for integration and e2e tests (`docker compose up -d --wait postgres`).

```bash
bun run test               # all tests
bun run test:unit
bun run test:integration
bun run test:e2e
```

## Before committing

1. Make sure the local Postgres is running (`docker compose up -d --wait postgres` in `apps/api`).
2. Run the whole suite from `apps/api`: `bun run test`.
3. **If any test fails, do not commit.** Stop and tell the user:
   - which tests failed (file and test name);
   - the error shown (expected vs received, or the thrown error);
   - the likely cause and what is needed to fix it.
4. If the suite cannot run (e.g. Postgres or Docker is down), do not commit either: tell the user why it could not run.
5. Only commit when every test passes, and say in the summary that the suite passed and how many tests ran.
