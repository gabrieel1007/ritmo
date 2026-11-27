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
│   └── unit/                 Pure helpers
└── <context>/
    ├── unit/                 Handlers and services with the in-memory repository. No database
    ├── integration/          Repositories against the real test database
    └── e2e/                  HTTP routes (app.handle) against the real test database
```

### Current map

| Module | Unit | Integration | E2E |
| --- | --- | --- | --- |
| `auth` | `auth-shared.service`, `sign-up`, `sign-in`, `sign-out`, `forgot-password`, `validate-reset-token`, `reset-password` handlers | `auth.repository` | `sign-up`, `sign-in`, `sign-out`, `password-reset` |
| `shared` | `calendar`, `week-progress`, `user-presenter` | — | — |
| `users` | `users-shared.service`, `get-me.handler` | `users.repository` | `me` |
| `goals` | `goals-shared.service`, `list-goals`, `create-goal`, `update-goal`, `delete-goal`, `complete-goal`, `undo-completion` handlers | `goals.repository` | `list-goals`, `create-goal`, `update-goal`, `delete-goal`, `complete-goal`, `undo-completion` |
| `week` | `week-shared.service`, `get-week.handler` | `week.repository` | `get-week` |

Mocks: `in-memory-auth`, `in-memory-users`, `in-memory-goals`, `in-memory-week` repositories.

### Test types

| Type | File | Database | What it checks |
| --- | --- | --- | --- |
| Unit | `test/<context>/unit/<name>.handler.test.ts`, `<context>-shared.service.test.ts` | No | Business rules and error codes |
| Integration | `test/<context>/integration/<context>.repository.test.ts` | Yes | Queries, constraints, cascades, transactions |
| E2E | `test/<context>/e2e/<route-or-flow>.test.ts` | Yes | Status codes, response bodies, cookies, ownership |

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
2. Add `test/mocks/in-memory-<context>.repository.ts` implementing `<Context>RepositoryInterface`.
3. Unit: one file per handler and one for `<context>-shared.service`.
4. Integration: one `<context>.repository.test.ts` covering queries and database constraints.
5. E2E: one file per route, including the `401` without session and the ownership `404`.
6. Update the **Current map** above.

### Commands

The local Postgres must be running for integration and e2e tests (`docker compose up -d`).

```bash
bun run test               # all tests
bun run test:unit
bun run test:integration
bun run test:e2e
```

## Before committing

1. Make sure the local Postgres is running (`docker compose up -d` in `apps/api`).
2. Run the whole suite from `apps/api`: `bun run test`.
3. **If any test fails, do not commit.** Stop and tell the user:
   - which tests failed (file and test name);
   - the error shown (expected vs received, or the thrown error);
   - the likely cause and what is needed to fix it.
4. If the suite cannot run (e.g. Postgres or Docker is down), do not commit either: tell the user why it could not run.
5. Only commit when every test passes, and say in the summary that the suite passed and how many tests ran.
