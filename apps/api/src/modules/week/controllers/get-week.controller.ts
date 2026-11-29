import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
import { exampleWeek } from "../../shared/openapi/examples";
import { jsonResponse, sessionErrors } from "../../shared/openapi/responses";
import type { GetWeekHandler } from "../handlers/get-week.handler";
import { GetWeekQuery } from "../queries/get-week.query";

export const getWeekController = (handler: GetWeekHandler, authGuard: AuthGuard) =>
  new Elysia({ name: "week.get" })
    .use(authGuard)
    .get("", ({ user, calendar }) => handler.execute(new GetWeekQuery(user.id, calendar)), {
      detail: {
        summary: "Semana atual",
        description: [
          'Tudo o que a tela "Sua semana" precisa, em uma chamada só.',
          "",
          "**Requer login** (cookie `ritmo_session`).",
          "",
          "**Resposta**",
          "- `today`, `weekStart`, `weekEnd`: hoje e o intervalo da semana (domingo a sábado).",
          "- `nextWeekStart`: quando começa a próxima semana.",
          "- `summary`: feitas, total planejado, porcentagem e se a semana está fechada (`isClosed`).",
          "- `goals[]`: metas com o progresso de cada uma.",
          "- `history[]`: marcações da semana, da mais recente para a mais antiga.",
          "",
          "**Respostas**",
          "- `200`: semana devolvida.",
          "- `401 UNAUTHORIZED`: não há sessão.",
          "- `401 SESSION_EXPIRED`: a sessão expirou.",
        ].join("\n"),
        tags: ["Semana"],
        responses: {
          200: jsonResponse("A semana atual, no fuso da pessoa", exampleWeek),
          ...sessionErrors,
        },
      },
    });
