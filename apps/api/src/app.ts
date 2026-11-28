import { sql } from "drizzle-orm";
import { Elysia } from "elysia";
import { authModule } from "./modules/auth/auth.module";
import { goalsModule } from "./modules/goals/goals.module";
import { db } from "./modules/shared/database";
import { openapiDocs } from "./modules/shared/openapi/docs";
import { sharedModule } from "./modules/shared/shared.module";
import { usersModule } from "./modules/users/users.module";
import { weekModule } from "./modules/week/week.module";

export const app = new Elysia()
  .use(openapiDocs)
  .use(sharedModule)
  .get(
    "/health",
    async ({ set }) => {
      try {
        await db.execute(sql`select 1`);
        return { status: "ok" };
      } catch (error) {
        console.error("[health] database is unreachable", error);
        set.status = 503;
        return { status: "unavailable" };
      }
    },
    {
      detail: {
        summary: "Verificar se a API está no ar",
        description: [
          "Verifica se a API está no ar e se consegue falar com o banco. Usado pelo Docker e pelo monitoramento.",
          "",
          "Não precisa de login.",
          "",
          "**Respostas**",
          '- `200`: `{ "status": "ok" }`.',
          '- `503`: `{ "status": "unavailable" }`, quando o banco não responde.',
        ].join("\n"),
        tags: ["Saúde"],
      },
    },
  )
  .group("/api", (api) => api.use(authModule).use(usersModule).use(goalsModule).use(weekModule));
