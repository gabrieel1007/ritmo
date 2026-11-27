import { Elysia } from "elysia";
import { authModule } from "./modules/auth/auth.module";
import { goalsModule } from "./modules/goals/goals.module";
import { openapiDocs } from "./modules/shared/docs/openapi-docs";
import { sharedModule } from "./modules/shared/shared.module";
import { usersModule } from "./modules/users/users.module";
import { weekModule } from "./modules/week/week.module";

export const app = new Elysia()
  .use(openapiDocs)
  .use(sharedModule)
  .get("/health", () => ({ status: "ok" }), {
    detail: {
      summary: "Verificar se a API está no ar",
      description: [
        "Verifica se a API está no ar. Usado pelo Docker e pelo monitoramento.",
        "",
        "Não precisa de login.",
        "",
        "**Respostas**",
        "- `200`: `{ \"status\": \"ok\" }`.",
      ].join("\n"),
      tags: ["Saúde"],
    },
  })
  .group("/api", (api) =>
    api.use(authModule).use(usersModule).use(goalsModule).use(weekModule),
  );
