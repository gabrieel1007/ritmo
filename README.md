# Ritmo

Aplicativo para calcular e acompanhar metas semanais.

Monorepo com [Bun workspaces](https://bun.sh/docs/install/workspaces):

| Workspace | Descrição | Stack |
| --- | --- | --- |
| [`apps/web`](apps/web) | Frontend | React, Vite, Tailwind CSS |
| [`apps/api`](apps/api) | Backend | Elysia, Drizzle ORM, PostgreSQL |

## Começando

```bash
bun install
bun run dev:api   # API
bun run dev:web   # Web
```

Veja o README de cada app para detalhes.
