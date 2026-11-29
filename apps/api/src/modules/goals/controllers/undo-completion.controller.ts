import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
import { exampleGoal, exampleSummary } from "../../shared/openapi/examples";
import { errorResponse, jsonResponse, sessionErrors } from "../../shared/openapi/responses";
import { UndoCompletionCommand } from "../commands/undo-completion.command";
import type { UndoCompletionHandler } from "../handlers/undo-completion.handler";
import { completionParamsSchema } from "../schemas/goals.schemas";

export const undoCompletionController = (handler: UndoCompletionHandler, authGuard: AuthGuard) =>
  new Elysia({ name: "goals.undo-completion" })
    .use(authGuard)
    .delete(
      "/:goalId/completions/:completionId",
      ({ user, calendar, params }) =>
        handler.execute(
          new UndoCompletionCommand(user.id, calendar, params.goalId, params.completionId),
        ),
      {
        params: completionParamsSchema,
        detail: {
          summary: "Desfazer marcação",
          description: [
            'Remove uma marcação, como o botão "Desfazer" do histórico.',
            "",
            "**Requer login** (cookie `ritmo_session`).",
            "",
            "**Regras**",
            "- Só marcações da semana atual.",
            "- Desfazer uma marcação de hoje libera marcar a meta de novo hoje.",
            "",
            "**Respostas**",
            "- `200`: marcação removida. Devolve `goal` e `summary` atualizados.",
            "- `404 COMPLETION_NOT_FOUND`: a marcação não existe ou não é dessa pessoa.",
            "- `422 COMPLETION_NOT_IN_CURRENT_WEEK`: a marcação é de uma semana anterior.",
            "- `401 UNAUTHORIZED`: não há sessão.",
            "- `401 SESSION_EXPIRED`: a sessão expirou.",
            "- `422 VALIDATION_ERROR`: algum id não é um UUID.",
          ].join("\n"),
          tags: ["Metas"],
          responses: {
            200: jsonResponse("Marcação removida", {
              goal: { ...exampleGoal, completedCount: 2, doneToday: false },
              summary: { ...exampleSummary, completed: 18, percentage: 56 },
            }),
            404: errorResponse("A marcação não existe ou não é dessa pessoa", {
              code: "COMPLETION_NOT_FOUND",
              message: "Completion not found",
              summary: "Marcação não encontrada",
            }),
            422: errorResponse(
              "Marcação de outra semana, ou id inválido",
              {
                code: "COMPLETION_NOT_IN_CURRENT_WEEK",
                message: "Only completions from the current week can be undone",
                summary: "Marcação de uma semana anterior",
              },
              {
                code: "VALIDATION_ERROR",
                message: "Invalid request data",
                summary: "Id inválido",
                details: { fields: [{ path: "completionId", message: "Invalid UUID" }] },
              },
            ),
            ...sessionErrors,
          },
        },
      },
    );
