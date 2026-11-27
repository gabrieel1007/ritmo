import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
import { DeleteGoalCommand } from "../commands/delete-goal.command";
import type { DeleteGoalHandler } from "../handlers/delete-goal.handler";
import { goalParamsSchema } from "../schemas/goals.schemas";

export const deleteGoalController = (
  handler: DeleteGoalHandler,
  authGuard: AuthGuard,
) =>
  new Elysia({ name: "goals.delete" }).use(authGuard).delete(
    "/:goalId",
    async ({ user, params, status }) => {
      await handler.execute(new DeleteGoalCommand(user.id, params.goalId));
      return status(204);
    },
    {
      params: goalParamsSchema,
      detail: {
        summary: "Excluir meta",
        description: [
          "Exclui a meta e todas as marcações dela. Não dá para desfazer.",
          "",
          "**Requer login** (cookie `ritmo_session`).",
          "",
          "**Respostas**",
          "- `204`: meta excluída.",
          "- `404 GOAL_NOT_FOUND`: a meta não existe ou não é dessa pessoa.",
          "- `401 UNAUTHORIZED`: não há sessão.",
          "- `401 SESSION_EXPIRED`: a sessão expirou.",
        ].join("\n"),
        tags: ["Metas"],
      },
    },
  );
