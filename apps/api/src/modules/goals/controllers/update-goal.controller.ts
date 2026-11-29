import { updateGoalSchema } from "@ritmo/schemas";
import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
import { exampleGoal, exampleSummary } from "../../shared/openapi/examples";
import {
  bodyErrors,
  errorResponse,
  goalNotFound,
  jsonResponse,
  sessionErrors,
  validationError,
} from "../../shared/openapi/responses";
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
        parse: "json",
        body: updateGoalSchema.meta({
          examples: [{ title: "Meditar 10 minutos", weeklyFrequency: 4 }],
        }),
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
            "- `400 INVALID_JSON`, `413 PAYLOAD_TOO_LARGE` e `415 UNSUPPORTED_MEDIA_TYPE`: corpo que não é um JSON válido, maior que 100 KB ou sem `Content-Type: application/json`.",
          ].join("\n"),
          tags: ["Metas"],
          responses: {
            200: jsonResponse("Meta alterada", {
              goal: { ...exampleGoal, title: "Meditar 10 minutos", weeklyFrequency: 4 },
              summary: exampleSummary,
            }),
            404: goalNotFound,
            409: errorResponse("Nome já usado em outra meta", {
              code: "GOAL_TITLE_TAKEN",
              message: 'A goal named "Nadar" already exists',
              summary: "Já existe outra meta com esse nome",
              details: { title: "Nadar" },
            }),
            422: validationError("weeklyFrequency", "Escolha de 1 a 7 vezes."),
            ...sessionErrors,
            ...bodyErrors,
          },
        },
      },
    );
