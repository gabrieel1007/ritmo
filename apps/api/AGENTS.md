# AGENTS.md — API

Rules for `apps/api`. The root `AGENTS.md` rules also apply here.

## README

- After every change, check whether `apps/api/README.md` is still accurate: stack, setup steps, environment variables, scripts, structure, database tables and documentation links.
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
docker compose up -d   # start the local Postgres
```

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
├── repositories/
│   └── <context>.repository.ts
└── schemas/
    └── <context>.schemas.ts
```

### Layers

| Layer | Responsibility | Can call | Must not |
| --- | --- | --- | --- |
| **Module** (`<context>.module.ts`) | Elysia plugin with `name` and `prefix`. Creates the repository, service and handler instances and registers the controllers. | Everything in the module | Contain logic |
| **Controller** | Receives the request, validates the input with the Zod schemas, builds the command/query, calls the handler and returns the response. Holds the endpoint docs (`detail`: summary, tags, responses). | Handler | Contain business rules or touch the repository |
| **Command** | Data for a **write** use case (create, update, delete). Only data: a class with `readonly` fields, built by the controller. | — | Contain logic or call anything |
| **Query** | Data for a **read** use case. Same rules as a command. | — | Contain logic or call anything |
| **Handler** | One per command/query. Orchestrates the use case and applies its business rules. Method `execute(command)`. | Service, Repository | Know about HTTP (status, cookies, headers) or call another handler |
| **Service** | **One per module**: `<context>-shared.service.ts`. Business rules used by more than one handler of the module. | Repository | Be called by the controller |
| **Interface** | **One per module**: `<context>.interface.ts`. The repository contract. | — | — |
| **Repository** | The only layer that touches the database (Drizzle). Implements the module interface correctly. | Database | Contain business rules |
| **Schemas** | Zod schemas for the request input. Their inferred types are the DTOs. | — | — |

### Validation

- **Input shape** (required fields, types, sizes, formats): Zod schemas in `schemas/<context>.schemas.ts`, applied in the controller (`body`, `params`, `query`).
- **Business rules** (duplicated title, one completion per day, ownership): handler or service, throwing `AppError`.
- When a DTO is needed, export the schema type: `export type CreateGoalDto = z.infer<typeof createGoalSchema>`.

### Classes and dependency injection

Repositories, services and handlers are **classes**, NestJS style. Dependencies come through the constructor and are typed by interfaces when possible. There is no DI container: the module file creates the instances.

```ts
export class CreateGoalCommand {
  constructor(
    readonly userId: string,
    readonly title: string,
    readonly weeklyFrequency: number,
  ) {}
}
```

```ts
export interface GoalsRepositoryInterface {
  findByTitle(userId: string, title: string): Promise<Goal | undefined>
  create(userId: string, data: CreateGoalDto): Promise<Goal>
}
```

```ts
export class GoalsRepository implements GoalsRepositoryInterface {
  constructor(private readonly database: Database) {}

  async findByTitle(userId: string, title: string) {
    return this.database.query.goals.findFirst({
      where: and(eq(goals.userId, userId), sql`lower(${goals.title}) = lower(${title})`),
    })
  }

  async create(userId: string, data: CreateGoalDto) {
    const [goal] = await this.database.insert(goals).values({ userId, ...data }).returning()
    return goal
  }
}
```

```ts
export class CreateGoalHandler {
  constructor(
    private readonly goalsRepository: GoalsRepositoryInterface,
    private readonly goalsSharedService: GoalsSharedService,
  ) {}

  async execute(command: CreateGoalCommand) {
    await this.goalsSharedService.ensureTitleAvailable(command.userId, command.title)
    return this.goalsRepository.create(command.userId, {
      title: command.title,
      weeklyFrequency: command.weeklyFrequency,
    })
  }
}
```

```ts
export const createGoalController = (handler: CreateGoalHandler) =>
  new Elysia({ name: 'goals.create' }).post(
    '/',
    async ({ user, body, status }) => {
      const command = new CreateGoalCommand(user.id, body.title, body.weeklyFrequency)
      return status(201, await handler.execute(command))
    },
    {
      body: createGoalSchema,
      detail: { summary: 'Create a goal', tags: ['Goals'] },
    },
  )
```

```ts
const goalsRepository = new GoalsRepository(database)
const goalsSharedService = new GoalsSharedService(goalsRepository)

export const goalsModule = new Elysia({ name: 'goals', prefix: '/goals' })
  .use(createGoalController(new CreateGoalHandler(goalsRepository, goalsSharedService)))
```

### Shared

`modules/shared` holds what every module uses and is **not** about authentication:

```
modules/shared/
├── shared.module.ts        Global plugins (error handler), registered in src/index.ts
├── database/
│   ├── index.ts            Drizzle instance (db) and Database type
│   ├── schema.ts           Tables, indexes and relations
│   └── queries/            Queries reused by more than one repository
├── docs/                   OpenAPI docs plugin, protected by Basic Auth (USER_OPENAPI / PASSWORD_OPENAPI)
├── errors/                 AppError, ErrorCode, error handler, database error helpers
├── helpers/                Calendar and timezone, week progress, rate limiter, mailer, user presenter
└── interfaces/             Endpoint response interfaces
```

Authentication code (sessions, password hashing, auth guard) lives in the `auth` module:

- `auth/guards/auth.guard.ts` resolves `user`, `session` and `calendar` (current week in the user timezone) for protected routes, and keeps `users.timezone` in sync with the `X-Timezone` header.
- `auth.module.ts` exports `authGuard`; other modules import it and pass it to their controllers.

### Controllers

- A controller is a function that receives its handler (and `authGuard` when the route is protected) and returns an Elysia plugin with one route.
- Root routes of a module use an empty path (`""`), so the docs show `/api/goals` and not `/api/goals/`.
- Every route has `detail` with `summary`, `description` and `tags` for the OpenAPI docs at `/openapi`.
- The OpenAPI texts (`summary`, `description`, tag names and the API description) are written in **pt-BR**, because they are read by people in the docs page. Code identifiers stay in English.
- Every `description` follows the same layout, written as an array of lines joined with `"\n"`: one sentence about what the route does → `**Requer login**` (protected routes) → `**Regras**` → `**Resposta**` (fields, when useful) → `**Respostas**` (each status with its error code).
- Tags in use: `Autenticação`, `Usuários`, `Metas`, `Semana`, `Saúde`. A new tag must also be listed in `shared/docs/openapi-docs.ts`.
- `/openapi` and `/openapi/json` require Basic Auth with `USER_OPENAPI` and `PASSWORD_OPENAPI`. API routes are not affected.

## Conventions

- File names: kebab-case with the layer as suffix (`create-goal.handler.ts`, `goals.repository.ts`).
- Class names: PascalCase with the layer as suffix (`CreateGoalHandler`, `GoalsRepository`, `GoalsSharedService`, `CreateGoalCommand`).
- Interfaces: `<Context>RepositoryInterface` in `interfaces/<context>.interface.ts`.
- Elysia plugins always have a unique `name`, so they are not registered twice.
- Routes are prefixed with `/api` and follow `.docs/casos-de-uso.md` (paths, status codes and error codes).
- Errors: handlers and services throw `AppError(code, status, message, details?)`; the shared error handler (`error instanceof AppError`) turns it into `{ "code": "...", "message": "...", ...details }`. New codes are added to `ErrorCode`. Never return raw database errors.
- Modules that only read data (`users`, `week`) have no commands.
- IDs are UUID v7 generated with `Bun.randomUUIDv7()`.
- Dates: store `timestamptz`; compute "today" and the week (Sunday to Saturday) with the user timezone.
- Authentication is implemented by hand (no auth libraries): argon2id with `Bun.password`, session and reset tokens stored only as SHA-256 hashes.

## Database

- The Drizzle schema is the only place where tables are defined.
- Every schema change goes through `bun run db:generate`; never edit a generated migration by hand.
- Constraints that protect business rules live in the database too (unique indexes, checks, cascades).

## Tests

- Unit tests: handlers and services with fake repositories that implement the module interface. Fast, no database.
- Integration tests: repositories and controllers against a real Postgres test database.
- E2E tests: a few full flows (sign up → create goal → mark → undo).
- Test files sit next to the code they test: `create-goal.handler.test.ts`.
- Run with `bun test`.
