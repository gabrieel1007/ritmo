import { Elysia } from "elysia";
import { ForgotPasswordCommand } from "../commands/forgot-password.command";
import type { ForgotPasswordHandler } from "../handlers/forgot-password.handler";
import { forgotPasswordSchema } from "../schemas/auth.schemas";

export const forgotPasswordController = (handler: ForgotPasswordHandler) =>
  new Elysia({ name: "auth.forgot-password" }).post(
    "/password/forgot",
    async ({ body, status }) =>
      status(202, await handler.execute(new ForgotPasswordCommand(body.email))),
    {
      body: forgotPasswordSchema,
      detail: {
        summary: "Pedir link para criar uma nova senha",
        description: [
          "Envia por e-mail um link para a pessoa criar uma nova senha.",
          "",
          "**Regras**",
          "- A resposta é sempre a mesma, exista ou não uma conta com o e-mail.",
          "- O link vale por 1 hora, e só o mais recente funciona.",
          "- Um novo pedido para o mesmo e-mail só depois de 60 segundos.",
          "- Em desenvolvimento, o link aparece no log da API.",
          "",
          "**Respostas**",
          "- `202`: pedido aceito. Devolve `resendAvailableAt` (quando pode pedir de novo).",
          "- `429 RESEND_COOLDOWN`: ainda não passaram 60 segundos. Devolve `resendAvailableAt`.",
          "- `422 VALIDATION_ERROR`: campos inválidos.",
        ].join("\n"),
        tags: ["Autenticação"],
      },
    },
  );
