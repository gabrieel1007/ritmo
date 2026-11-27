import { updateGoalSchema } from "@ritmo/schemas";
import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
import { UpdateGoalCommand } from "../commands/update-goal.command";
import type { UpdateGoalHandler } from "../handlers/update-goal.handler";
import { goalParamsSchema } from "../schemas/goals.schemas";

export const updateGoalController = (handler: UpdateGoalHandler, authGuard: AuthGuard) =>
  new Elysia({ name: "goals.update" })
    .use(authGuard)
    .patch(
      "/:goalId",
      ({ user, calendar, params, body }) =>
        handler.execute(
          new UpdateGoalCommand(user.id, calendar, params.goalId, body.title, body.weeklyFrequency),
        ),
      {
        params: goalParamsSchema,
        body: updateGoalSchema,
        detail: {
          summary: "Editar meta",
          description: [
            "Muda o nome e/ou quantas vezes por semana.",
            "",
            "**Requer login** (cookie `ritmo_session`).",
            "",
            "**Regras**",
            "- Envie pelo menos um dos campos.",
            "- Mesmas regras do cadastro para nome e vezes por semana.",
            "- O que já foi marcado na semana continua contando. Se a nova frequência for menor ou igual ao que já foi feito, a meta fica concluída.",
            "",
            "**Respostas**",
            "- `200`: meta alterada. Devolve `goal` e `summary`.",
            "- `404 GOAL_NOT_FOUND`: a meta não existe ou não é dessa pessoa.",
            "- `409 GOAL_TITLE_TAKEN`: já existe outra meta com esse nome.",
            "- `422 VALIDATION_ERROR`: campos inválidos.",
            "- `401 UNAUTHORIZED`: não há sessão.",
            "- `401 SESSION_EXPIRED`: a sessão expirou.",
          ].join("\n"),
          tags: ["Metas"],
        },
      },
    );
