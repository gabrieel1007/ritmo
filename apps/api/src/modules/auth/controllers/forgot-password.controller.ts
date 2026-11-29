import { forgotPasswordSchema } from "@ritmo/schemas";
import { Elysia } from "elysia";
import { exampleRetryAt } from "../../shared/openapi/examples";
import {
  bodyErrors,
  errorResponse,
  jsonResponse,
  validationError,
} from "../../shared/openapi/responses";
import { ForgotPasswordCommand } from "../commands/forgot-password.command";
import type { ForgotPasswordHandler } from "../handlers/forgot-password.handler";

export const forgotPasswordController = (handler: ForgotPasswordHandler) =>
  new Elysia({ name: "auth.forgot-password" }).post(
    "/password/forgot",
    async ({ body, status }) =>
      status(202, await handler.execute(new ForgotPasswordCommand(body.email))),
    {
      parse: "json",
      body: forgotPasswordSchema.meta({ examples: [{ email: "steve@email.com" }] }),
      detail: {
        summary: "Pedir link para criar uma nova senha",
        description: [
          "Envia por e-mail um link para a pessoa criar uma nova senha.",
          "",
          "**Regras**",
          "- A resposta é sempre a mesma, exista ou não uma conta com o e-mail.",
          "- O link vale por 1 hora, e só o mais recente funciona.",
          "- Um novo pedido para o mesmo e-mail só depois de 60 segundos.",
          "- Em desenvolvimento, sem `SMTP_HOST`, o link aparece no log da API.",
          "- Se o servidor de e-mail falhar, a resposta é `503` com ou sem conta, e o pedido pode ser feito de novo na hora.",
          "",
          "**Respostas**",
          "- `202`: pedido aceito. Devolve `resendAvailableAt` (quando pode pedir de novo).",
          "- `429 RESEND_COOLDOWN`: ainda não passaram 60 segundos. Devolve `resendAvailableAt`.",
          "- `422 VALIDATION_ERROR`: campos inválidos.",
          "- `503 EMAIL_DELIVERY_FAILED`: não deu pra enviar o e-mail. Pode tentar de novo na hora.",
          "- `400 INVALID_JSON`, `413 PAYLOAD_TOO_LARGE` e `415 UNSUPPORTED_MEDIA_TYPE`: corpo que não é um JSON válido, maior que 100 KB ou sem `Content-Type: application/json`.",
        ].join("\n"),
        tags: ["Autenticação"],
        responses: {
          202: jsonResponse("Pedido aceito, exista ou não a conta", {
            resendAvailableAt: exampleRetryAt,
          }),
          422: validationError("email", "Digite um e-mail válido, como nome@email.com"),
          429: errorResponse("Pedido feito há menos de 60 segundos", {
            code: "RESEND_COOLDOWN",
            message: "Wait before requesting another link",
            summary: "Espere para pedir de novo",
            details: { resendAvailableAt: exampleRetryAt },
          }),
          503: errorResponse("Não deu pra enviar o e-mail", {
            code: "EMAIL_DELIVERY_FAILED",
            message: "Could not send the email, try again later",
            summary: "Servidor de e-mail fora do ar",
          }),
          ...bodyErrors,
        },
      },
    },
  );
