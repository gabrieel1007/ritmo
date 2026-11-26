# AGENTS.md

## Project

Ritmo is an app for calculating and tracking weekly goals.

It is a monorepo managed with [Bun workspaces](https://bun.sh/docs/install/workspaces):

| Workspace  | Description | Stack                           |
| ---------- | ----------- | ------------------------------- |
| `apps/web` | Frontend    | React, Vite, Tailwind CSS (Bun) |
| `apps/api` | Backend     | Elysia, Drizzle ORM, PostgreSQL |

### Commands

```bash
bun install        # install all workspaces
bun run dev:web    # start the web app
bun run dev:api    # start the API
```

See `apps/web/README.md` and `apps/api/README.md` for app-specific details.

## Documentation

- All documentation must be written in English.

## Commits

- Follow [Conventional Commits](https://www.conventionalcommits.org/) (e.g. `feat: ...`, `fix: ...`, `chore: ...`).
- Never add a `Co-Authored-By` trailer or any other co-author/attribution line.
- Keep every commit description line at most 80 characters.
