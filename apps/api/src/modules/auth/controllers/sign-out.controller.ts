import { Elysia } from "elysia";
import { emptyResponse, sessionErrors } from "../../shared/openapi/responses";
import { SignOutCommand } from "../commands/sign-out.command";
import type { AuthGuard } from "../guards/auth.guard";
import type { SignOutHandler } from "../handlers/sign-out.handler";
import { SESSION_COOKIE } from "../services/auth-shared.service";

export const signOutController = (handler: SignOutHandler, authGuard: AuthGuard) =>
  new Elysia({ name: "auth.sign-out" }).use(authGuard).post(
    "/sign-out",
    async ({ session, cookie, status }) => {
      await handler.execute(new SignOutCommand(session.id));
      cookie[SESSION_COOKIE].remove();
      return status(204);
    },
    {
      detail: {
        summary: "Sair",
        description: [
          "Encerra a sessão atual e apaga o cookie `ritmo_session`.",
          "",
          "**Requer login** (cookie `ritmo_session`).",
          "",
          "**Respostas**",
          "- `204`: sessão encerrada.",
          "- `401 UNAUTHORIZED`: não há sessão.",
          "- `401 SESSION_EXPIRED`: a sessão expirou.",
        ].join("\n"),
        tags: ["Autenticação"],
        responses: {
          204: emptyResponse("Sessão encerrada e cookie apagado"),
          ...sessionErrors,
        },
      },
    },
  );
