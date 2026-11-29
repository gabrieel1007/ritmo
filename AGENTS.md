# AGENTS.md

## Project

Ritmo is an app for calculating and tracking weekly goals.

It is a monorepo managed with [Bun workspaces](https://bun.sh/docs/install/workspaces):

| Workspace          | Description                        | Stack                           |
| ------------------ | ---------------------------------- | ------------------------------- |
| `apps/web`         | Frontend                           | React, Vite, Tailwind CSS (Bun) |
| `apps/api`         | Backend                            | Elysia, Drizzle ORM, PostgreSQL |
| `packages/schemas` | Shared contract (`@ritmo/schemas`) | Zod                             |

### Commands

```bash
bun install        # install all workspaces
bun run ritmo:web  # start the web app
bun run ritmo:api  # start the API
bun run test       # run the API and web tests
bun run test:api   # run the API tests (needs PostgreSQL)
bun run test:web   # run the web tests
```

See `apps/web/README.md` and `apps/api/README.md` for app-specific details.

## Scope of the AGENTS.md files

- This root `AGENTS.md` holds the rules shared by **all** apps. They always apply.
- Each app has its own `AGENTS.md` with the rules that only apply to it:
  - [`apps/api/AGENTS.md`](apps/api/AGENTS.md): API rules (module organization, layers, database, tests).
  - [`apps/web/AGENTS.md`](apps/web/AGENTS.md): web rules (components, layout, design tokens).
- When working inside an app, follow the root file **and** that app's file. If they conflict, the app's file wins for that app only.
- A new app must come with its own `AGENTS.md` and be listed here.
- `packages/schemas` has no `AGENTS.md`; the rules below in _Shared contract_ cover it.

## Shared contract (`packages/schemas`)

- `@ritmo/schemas` is the contract between the API and the web: the Zod input schemas, the error codes (`errors.ts`), the response types (`responses.ts`) and the field limits (such as `MAX_EMAIL_LENGTH` and `MAX_GOAL_TITLE_LENGTH`).
- The API validates requests with these schemas and the web validates its forms with the same ones, so both apply the same rules and messages.
- Anything both apps need lives here and is never duplicated in one of them. A new rule, error code, response field or limit is added here first.
- Validation messages are user-facing text, so they are written in pt-BR.

## Code

- Do not write comments in `.js`, `.ts`, `.tsx` and `.yml` files (no `//`, `/* */`, JSDoc, `#` or commented-out code). Code and configuration must explain themselves through clear names and small functions.
- `.env.example` files are the exception: their `#` comments document the variables for whoever sets them up, and are written in pt-BR.
- Write everything in code in English: variables, functions, methods, classes, types, interfaces, enums, files, folders, database tables and columns, routes, error codes and test descriptions.
- The only exception is text shown to the user in the interface, which is written in pt-BR.
- Before finishing any change, review the diff and remove any comment or non-English identifier.

## Environment variables

- Each app validates its environment variables with Zod when it starts, and stops with the list of invalid fields instead of running with a wrong value.
- Each app has a `.env.example` that lists every variable it reads, with values that work for local development, so `cp .env.example .env` is enough to run it. A variable added to the code is added to `.env.example` in the same change.
- `.env` files are never committed.

## Format and check

The code is formatted and linted with [Biome](https://biomejs.dev) (`biome.json` at the root). Markdown files are not formatted.

```bash
bun run format     # format every workspace
bun run check      # Biome lint + format check, then typecheck of every workspace
```

- When you finish any change, run `bun run format` and then `bun run check` from the root.
- If `check` reports an error or a warning, do not treat the work as done: tell the user which file and rule failed, the message, and how to fix it.

## Documentation

- Every `README.md` in the project (root and each app) is written in **pt-BR**.
- `AGENTS.md` files and any other technical documentation are written in English.

## Tests

- `bun run test` runs both suites from the root.
- The API suite (`bun run test:api` from the root, or `bun run test` in `apps/api`) must pass before every commit that touches the API or `packages/schemas`. The API `AGENTS.md` describes how to run it.
- The web suite (`bun run test:web` from the root, or `bun run test` in `apps/web`) must pass before every commit that touches the web or `packages/schemas`. It needs no database. The web `AGENTS.md` describes its structure and when a test is required.

## Branches and CI

- `main` is the production branch and `homolog` the staging branch. Work is done in a branch created from `homolog` and merged into it through a pull request.
- Pull requests to `homolog` run `bun run check` and the web tests (`.github/workflows/ci-homolog.yml`).
- Pull requests to `main` run `bun run check`, the web tests and the API tests against a PostgreSQL service (`.github/workflows/ci-main.yml`).
- A pull request is merged only when its checks pass.

## Commits

- Follow [Conventional Commits](https://www.conventionalcommits.org/) (e.g. `feat: ...`, `fix: ...`, `chore: ...`).
- Never add a `Co-Authored-By` trailer or any other co-author/attribution line.
- Keep every commit description line at most 80 characters.
