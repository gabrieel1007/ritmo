import { signUpSchema } from "@ritmo/schemas";
import { Elysia } from "elysia";
import { parseTimezone } from "../../shared/helpers/calendar";
import { exampleRetryAt, exampleUser } from "../../shared/openapi/examples";
import {
  bodyErrors,
  errorResponse,
  jsonResponse,
  validationError,
} from "../../shared/openapi/responses";
import { SignUpCommand } from "../commands/sign-up.command";
import type { SignUpHandler } from "../handlers/sign-up.handler";
import { resolveClientIp } from "../helpers/client-ip";
import { SESSION_COOKIE, sessionCookieOptions } from "../services/auth-shared.service";

export const signUpController = (handler: SignUpHandler) =>
  new Elysia({ name: "auth.sign-up" }).post(
    "/sign-up",
    async ({ body, headers, cookie, status, request, server }) => {
      const command = new SignUpCommand(
        body.name,
        body.email,
        body.password,
        parseTimezone(headers["x-timezone"]),
        resolveClientIp({
          forwardedFor: request.headers.get("x-forwarded-for"),
          connectionIp: server?.requestIP(request)?.address,
        }),
      );
      const { user, session } = await handler.execute(command);

      cookie[SESSION_COOKIE].set({
        value: session.token,
        ...sessionCookieOptions(session.expiresAt),
      });

      return status(201, { user });
    },
    {
      parse: "json",
      body: signUpSchema.meta({
        examples: [{ name: "Steve Rogers", email: "steve@email.com", password: "Senha@123" }],
      }),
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
          "- Até 10 contas por hora a partir do mesmo IP.",
          "",
          "**Respostas**",
          "- `201`: conta criada. Devolve `user`.",
          "- `409 EMAIL_TAKEN`: já existe uma conta com esse e-mail.",
          "- `422 VALIDATION_ERROR`: campos inválidos.",
          "- `429 TOO_MANY_ATTEMPTS`: muitas contas criadas do mesmo IP. Devolve `retryAt`.",
          "- `400 INVALID_JSON`, `413 PAYLOAD_TOO_LARGE` e `415 UNSUPPORTED_MEDIA_TYPE`: corpo que não é um JSON válido, maior que 100 KB ou sem `Content-Type: application/json`.",
        ].join("\n"),
        tags: ["Autenticação"],
        responses: {
          201: jsonResponse("Conta criada, com o cookie `ritmo_session`", { user: exampleUser }),
          409: errorResponse("E-mail já cadastrado", {
            code: "EMAIL_TAKEN",
            message: "An account with this email already exists",
            summary: "Já existe uma conta com esse e-mail",
          }),
          422: validationError("email", "Digite um e-mail válido, como nome@email.com"),
          429: errorResponse("Muitas contas criadas do mesmo IP", {
            code: "TOO_MANY_ATTEMPTS",
            message: "Too many accounts created",
            summary: "Limite de 10 por hora",
            details: { retryAt: exampleRetryAt },
          }),
          ...bodyErrors,
        },
      },
    },
  );
