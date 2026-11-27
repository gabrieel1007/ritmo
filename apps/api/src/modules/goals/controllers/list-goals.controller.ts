import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
import type { ListGoalsHandler } from "../handlers/list-goals.handler";
import { ListGoalsQuery } from "../queries/list-goals.query";

export const listGoalsController = (
  handler: ListGoalsHandler,
  authGuard: AuthGuard,
) =>
  new Elysia({ name: "goals.list" }).use(authGuard).get(
    "",
    ({ user, calendar }) => handler.execute(new ListGoalsQuery(user.id, calendar)),
    {
      detail: {
        summary: "Listar metas",
        description: [
          "Lista as metas com o progresso de cada uma na semana atual. Usado na tela \"Suas metas\".",
          "",
          "**Requer login** (cookie `ritmo_session`).",
          "",
          "**Resposta**",
          "- `summary.goalsCount`: quantidade de metas.",
          "- `summary.totalWeeklyFrequency`: soma das vezes por semana de todas as metas.",
          "- `goals[]`: cada meta com `completedCount`, `doneToday` e `isCompleted`.",
          "",
          "**Respostas**",
          "- `200`: lista devolvida.",
          "- `401 UNAUTHORIZED`: não há sessão.",
          "- `401 SESSION_EXPIRED`: a sessão expirou.",
        ].join("\n"),
        tags: ["Metas"],
      },
    },
  );
