import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
import { exampleUser } from "../../shared/openapi/examples";
import { jsonResponse, sessionErrors } from "../../shared/openapi/responses";
import type { GetMeHandler } from "../handlers/get-me.handler";
import { GetMeQuery } from "../queries/get-me.query";

export const getMeController = (handler: GetMeHandler, authGuard: AuthGuard) =>
  new Elysia({ name: "users.get-me" })
    .use(authGuard)
    .get("", ({ user }) => handler.execute(new GetMeQuery(user.id)), {
      detail: {
        summary: "Dados da pessoa logada",
        description: [
          "Devolve nome, e-mail, iniciais (para o avatar) e fuso horário da pessoa logada.",
          "",
          "**Requer login** (cookie `ritmo_session`).",
          "",
          "**Respostas**",
          "- `200`: devolve `user`.",
          "- `401 UNAUTHORIZED`: não há sessão.",
          "- `401 SESSION_EXPIRED`: a sessão expirou.",
        ].join("\n"),
        tags: ["Usuários"],
        responses: {
          200: jsonResponse("A pessoa logada", { user: exampleUser }),
          ...sessionErrors,
        },
      },
    });
