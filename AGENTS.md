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
bun run dev:web    # start the web app
bun run dev:api    # start the API
```

See `apps/web/README.md` and `apps/api/README.md` for app-specific details.

## Scope of the AGENTS.md files

- This root `AGENTS.md` holds the rules shared by **all** apps. They always apply.
- Each app has its own `AGENTS.md` with the rules that only apply to it:
  - [`apps/api/AGENTS.md`](apps/api/AGENTS.md): API rules (module organization, layers, database, tests).
  - [`apps/web/AGENTS.md`](apps/web/AGENTS.md): web rules (components, layout, design tokens).
- When working inside an app, follow the root file **and** that app's file. If they conflict, the app's file wins for that app only.
- A new app must come with its own `AGENTS.md` and be listed here.

## Code

- Do not write comments in code (no `//`, `/* */`, JSDoc or commented-out code). Code must explain itself through clear names and small functions.
- Write everything in code in English: variables, functions, methods, classes, types, interfaces, enums, files, folders, database tables and columns, routes, error codes and test descriptions.
- The only exception is text shown to the user in the interface, which is written in pt-BR.
- Before finishing any change, review the diff and remove any comment or non-English identifier.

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

## Commits

- Follow [Conventional Commits](https://www.conventionalcommits.org/) (e.g. `feat: ...`, `fix: ...`, `chore: ...`).
- Never add a `Co-Authored-By` trailer or any other co-author/attribution line.
- Keep every commit description line at most 80 characters.
