import { resetPasswordSchema } from "@ritmo/schemas";
import { Elysia } from "elysia";
import {
  bodyErrors,
  emptyResponse,
  errorResponse,
  validationError,
} from "../../shared/openapi/responses";
import { ResetPasswordCommand } from "../commands/reset-password.command";
import type { ResetPasswordHandler } from "../handlers/reset-password.handler";

export const resetPasswordController = (handler: ResetPasswordHandler) =>
  new Elysia({ name: "auth.reset-password" }).post(
    "/password/reset",
    async ({ body, status }) => {
      await handler.execute(new ResetPasswordCommand(body.token, body.password));
      return status(204);
    },
    {
      parse: "json",
      body: resetPasswordSchema.meta({
        examples: [{ token: "o-token-que-veio-no-link-do-e-mail", password: "NovaSenha@123" }],
      }),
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
          "- `400 INVALID_JSON`, `413 PAYLOAD_TOO_LARGE` e `415 UNSUPPORTED_MEDIA_TYPE`: corpo que não é um JSON válido, maior que 100 KB ou sem `Content-Type: application/json`.",
        ].join("\n"),
        tags: ["Autenticação"],
        responses: {
          204: emptyResponse("Senha alterada. As sessões abertas da conta são encerradas"),
          410: errorResponse("Link vencido, já usado ou trocado por um mais novo", {
            code: "RESET_TOKEN_EXPIRED",
            message: "This reset link has expired",
            summary: "Link expirado",
          }),
          422: validationError("password", "A senha precisa ter pelo menos 8 caracteres."),
          ...bodyErrors,
        },
      },
    },
  );
