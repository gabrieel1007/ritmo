import { Elysia } from "elysia";
import { errorResponse, jsonResponse } from "../../shared/openapi/responses";
import type { ValidateResetTokenHandler } from "../handlers/validate-reset-token.handler";
import { ValidateResetTokenQuery } from "../queries/validate-reset-token.query";
import { resetTokenParamsSchema } from "../schemas/auth.schemas";

export const validateResetTokenController = (handler: ValidateResetTokenHandler) =>
  new Elysia({ name: "auth.validate-reset-token" }).get(
    "/password/reset/:token",
    ({ params }) => handler.execute(new ValidateResetTokenQuery(params.token)),
    {
      params: resetTokenParamsSchema,
      detail: {
        summary: "Validar o link de nova senha",
        description: [
          "Confere se o link de nova senha ainda vale, antes de mostrar o formulário.",
          "",
          "**Respostas**",
          "- `200`: link válido. Devolve o `email` da conta.",
          "- `410 RESET_TOKEN_EXPIRED`: o link expirou, já foi usado ou foi trocado por um mais novo.",
        ].join("\n"),
        tags: ["Autenticação"],
        responses: {
          200: jsonResponse("Link válido", { email: "steve@email.com" }),
          410: errorResponse("Link vencido, já usado ou trocado por um mais novo", {
            code: "RESET_TOKEN_EXPIRED",
            message: "This reset link has expired",
            summary: "Link expirado",
          }),
        },
      },
    },
  );
