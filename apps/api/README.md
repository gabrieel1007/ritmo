# Ritmo — API

Backend do Ritmo em **Elysia** (Bun), com **Drizzle ORM** e **PostgreSQL**.

## Configuração

```bash
cp .env.example .env
docker compose up -d   # sobe o Postgres local
bun dev                # http://localhost:3333/health
```

## Banco de dados

- Schema: `src/db/schema.ts`
- Conexão: `src/db/index.ts`

```bash
bun run db:generate  # gera migrations
bun run db:migrate   # aplica migrations
bun run db:studio    # abre o Drizzle Studio
```
