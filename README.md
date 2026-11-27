# Ritmo

**Ritmo** is an app to plan and track weekly goals. You choose activities that are good for you and how many times per week you want to do them ("meditate 5 times", "swim twice"), mark each time you do one, and follow your progress until the week closes.

## Features

- Sign up and sign in with email and password, and password reset by email.
- Create, edit and delete goals with 1 to 7 times per week.
- Mark a goal as done (once per day, up to the weekly goal) and undo it.
- Weekly progress from Sunday to Saturday, in the user timezone, with the history of the week.

## Project status

| App | Status |
| --- | --- |
| [`apps/api`](apps/api) | ✅ Ready: authentication, goals, completions, week, API docs, tests and Docker image |
| [`apps/web`](apps/web) | 🚧 Starting: project setup only; the screens are not built yet |

## Monorepo

The repository uses [Bun workspaces](https://bun.sh/docs/install/workspaces). Each app has its own `README.md` with the details to run it.

| Workspace | What it is | Stack |
| --- | --- | --- |
| [`apps/api`](apps/api) | Backend (REST API) | Bun, Elysia, Zod, Drizzle ORM, PostgreSQL, Docker |
| [`apps/web`](apps/web) | Frontend | React, Vite, Tailwind CSS, Bun |

```
ritmo/
├── apps/
│   ├── api/          Backend: see apps/api/README.md
│   └── web/          Frontend: see apps/web/README.md
├── AGENTS.md         Rules shared by every app (code, docs, commits)
├── package.json      Workspaces and root scripts
└── bun.lock          Lockfile of every workspace
```

## Quick start

Requirements: [Git](https://git-scm.com), [Bun](https://bun.sh) 1.3+ and [Docker](https://docs.docker.com/get-docker/) with Docker Compose.

```bash
git clone https://github.com/gabrieel1007/ritmo.git
cd ritmo
bun install
```

### API

```bash
cd apps/api
cp .env.example .env
docker compose up -d postgres
bun run db:migrate
bun dev
```

The API runs at `http://localhost:3333` and its interactive docs at `http://localhost:3333/openapi`.

The full step by step (including how to run everything in Docker, every environment variable and troubleshooting) is in **[apps/api/README.md](apps/api/README.md)**.

### Web

```bash
bun run dev:web
```

The web app runs at `http://localhost:5173`. See [apps/web/README.md](apps/web/README.md).

## Root scripts

Run them at the repository root.

| Command | What it does |
| --- | --- |
| `bun install` | Installs the dependencies of every app |
| `bun run dev:api` | Starts the API in watch mode (needs Postgres running and `apps/api/.env`) |
| `bun run dev:web` | Starts the web app |

## Conventions

- Code, identifiers and documentation in English; text shown to the user in pt-BR.
- No comments in code.
- [Conventional Commits](https://www.conventionalcommits.org/), up to 80 characters per line.
- The API test suite must pass before every commit.

The full rules are in [`AGENTS.md`](AGENTS.md) and in the `AGENTS.md` of each app.
