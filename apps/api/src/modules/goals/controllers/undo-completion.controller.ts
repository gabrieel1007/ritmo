import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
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
          ].join("\n"),
          tags: ["Metas"],
        },
      },
    );
