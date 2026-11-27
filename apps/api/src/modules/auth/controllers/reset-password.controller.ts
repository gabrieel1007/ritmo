import { Elysia } from "elysia";
import { ResetPasswordCommand } from "../commands/reset-password.command";
import type { ResetPasswordHandler } from "../handlers/reset-password.handler";
import { resetPasswordSchema } from "../schemas/auth.schemas";

export const resetPasswordController = (handler: ResetPasswordHandler) =>
  new Elysia({ name: "auth.reset-password" }).post(
    "/password/reset",
    async ({ body, status }) => {
      await handler.execute(new ResetPasswordCommand(body.token, body.password));
      return status(204);
    },
    {
      body: resetPasswordSchema,
      detail: {
        summary: "Salvar a nova senha",
        description: [
          "Salva a nova senha usando o `token` que veio no link.",
          "",
          "**Regras**",
          "- Senha: de 8 a 128 caracteres.",
          "- O token só pode ser usado uma vez.",
          "- Encerra as sessões em todos os aparelhos.",
          "",
          "**Respostas**",
          "- `204`: senha alterada.",
          "- `410 RESET_TOKEN_EXPIRED`: o link expirou, já foi usado ou foi trocado por um mais novo.",
          "- `422 VALIDATION_ERROR`: campos inválidos.",
        ].join("\n"),
        tags: ["Autenticação"],
      },
    },
  );
