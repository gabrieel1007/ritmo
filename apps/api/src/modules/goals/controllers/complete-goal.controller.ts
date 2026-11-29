import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
import { exampleCompletion, exampleGoal, exampleSummary } from "../../shared/openapi/examples";
import {
  errorResponse,
  goalNotFound,
  invalidId,
  jsonResponse,
  sessionErrors,
} from "../../shared/openapi/responses";
import { CompleteGoalCommand } from "../commands/complete-goal.command";
import type { CompleteGoalHandler } from "../handlers/complete-goal.handler";
import { goalParamsSchema } from "../schemas/goals.schemas";

export const completeGoalController = (handler: CompleteGoalHandler, authGuard: AuthGuard) =>
  new Elysia({ name: "goals.complete" })
    .use(authGuard)
    .post(
      "/:goalId/completions",
      async ({ user, calendar, params, status }) =>
        status(
          201,
          await handler.execute(new CompleteGoalCommand(user.id, calendar, params.goalId)),
        ),
      {
        params: goalParamsSchema,
        detail: {
          summary: "Marcar meta como feita hoje",
          description: [
            "Registra que a meta foi feita hoje (no fuso horário da pessoa).",
            "",
            "**Requer login** (cookie `ritmo_session`).",
            "",
            "**Regras**",
            "- Cada meta pode ser marcada uma vez por dia.",
            "- Não passa do limite de vezes por semana.",
            "",
            "**Respostas**",
            "- `201`: marcação criada. Devolve `completion`, `goal` e `summary`.",
            "- `404 GOAL_NOT_FOUND`: a meta não existe ou não é dessa pessoa.",
            "- `409 ALREADY_DONE_TODAY`: a meta já foi marcada hoje.",
            "- `409 GOAL_ALREADY_COMPLETED`: a meta já atingiu as vezes da semana.",
            "- `401 UNAUTHORIZED`: não há sessão.",
            "- `401 SESSION_EXPIRED`: a sessão expirou.",
            "- `422 VALIDATION_ERROR`: `goalId` não é um UUID.",
          ].join("\n"),
          tags: ["Metas"],
          responses: {
            201: jsonResponse("Marcação criada", {
              completion: exampleCompletion,
              goal: { ...exampleGoal, completedCount: 4 },
              summary: { ...exampleSummary, completed: 20, percentage: 63 },
            }),
            404: goalNotFound,
            409: errorResponse(
              "A meta já foi marcada hoje ou já fechou a semana",
              {
                code: "ALREADY_DONE_TODAY",
                message: '"Meditar" was already completed today',
                summary: "Já marcada hoje",
                details: { goalTitle: "Meditar" },
              },
              {
                code: "GOAL_ALREADY_COMPLETED",
                message: '"Meditar" is already completed this week',
                summary: "Já fechou a semana",
                details: { goalTitle: "Meditar", weeklyFrequency: 5 },
              },
            ),
            422: invalidId("goalId"),
            ...sessionErrors,
          },
        },
      },
    );
