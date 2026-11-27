import { Elysia } from "elysia";
import { parseTimezone } from "../../shared/helpers/calendar";
import { presentUser } from "../../shared/helpers/user-presenter";
import { SignUpCommand } from "../commands/sign-up.command";
import type { SignUpHandler } from "../handlers/sign-up.handler";
import { signUpSchema } from "../schemas/auth.schemas";
import {
  SESSION_COOKIE,
  sessionCookieOptions,
} from "../services/auth-shared.service";

export const signUpController = (handler: SignUpHandler) =>
  new Elysia({ name: "auth.sign-up" }).post(
    "/sign-up",
    async ({ body, headers, cookie, status }) => {
      const command = new SignUpCommand(
        body.name,
        body.email,
        body.password,
        parseTimezone(headers["x-timezone"]),
      );
      const { user, session } = await handler.execute(command);

      cookie[SESSION_COOKIE].set({
        value: session.token,
        ...sessionCookieOptions(session.expiresAt),
      });

      return status(201, { user: presentUser(user) });
    },
    {
      body: signUpSchema,
      detail: {
        summary: "Criar conta com e-mail e senha",
        description: [
          "Cria a conta, inicia a sessão e grava o cookie `ritmo_session` no navegador.",
          "",
          "**Regras**",
          "- Nome: obrigatório, até 100 caracteres.",
          "- E-mail: formato válido, salvo em minúsculas.",
          "- Senha: de 8 a 128 caracteres.",
          "- Fuso horário: vem do header `X-Timezone` (padrão `America/Sao_Paulo`).",
          "",
          "**Respostas**",
          "- `201`: conta criada. Devolve `user`.",
          "- `409 EMAIL_TAKEN`: já existe uma conta com esse e-mail.",
          "- `422 VALIDATION_ERROR`: campos inválidos.",
        ].join("\n"),
        tags: ["Autenticação"],
      },
    },
  );
