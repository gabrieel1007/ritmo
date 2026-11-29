import { signInSchema } from "@ritmo/schemas";
import { Elysia } from "elysia";
import { AppError } from "../../shared/errors/app-error";
import { parseTimezone } from "../../shared/helpers/calendar";
import { presentUser } from "../../users/helpers/user-presenter";
import { SignInCommand } from "../commands/sign-in.command";
import type { SignInHandler } from "../handlers/sign-in.handler";
import { resolveClientIp } from "../helpers/client-ip";
import { RateLimiter } from "../helpers/rate-limiter";
import { SESSION_COOKIE, sessionCookieOptions } from "../services/auth-shared.service";

const signInLimiter = new RateLimiter(5, 15 * 60 * 1000);

export const signInController = (handler: SignInHandler) =>
  new Elysia({ name: "auth.sign-in" }).post(
    "/sign-in",
    async ({ body, headers, cookie, request, server }) => {
      const ip = resolveClientIp({
        forwardedFor: request.headers.get("x-forwarded-for"),
        connectionIp: server?.requestIP(request)?.address,
      });
      const limiterKey = `${ip}:${body.email}`;
      const attempt = signInLimiter.hit(limiterKey);

      if (!attempt.allowed) {
        throw new AppError("TOO_MANY_ATTEMPTS", 429, "Too many sign-in attempts", {
          retryAt: attempt.resetAt.toISOString(),
        });
      }

      const command = new SignInCommand(
        body.email,
        body.password,
        parseTimezone(headers["x-timezone"]),
      );
      const { user, session } = await handler.execute(command);

      signInLimiter.reset(limiterKey);
      cookie[SESSION_COOKIE].set({
        value: session.token,
        ...sessionCookieOptions(session.expiresAt),
      });

      return { user: presentUser(user) };
    },
    {
      body: signInSchema,
      detail: {
        summary: "Entrar com e-mail e senha",
        description: [
          "Inicia a sessão e grava o cookie `ritmo_session` no navegador.",
          "",
          "**Regras**",
          "- Até 5 tentativas a cada 15 minutos (por IP e e-mail).",
          "- Atualiza o fuso horário da pessoa com o header `X-Timezone`.",
          "",
          "**Respostas**",
          "- `200`: login feito. Devolve `user`.",
          "- `401 INVALID_CREDENTIALS`: e-mail ou senha incorretos.",
          "- `409 GOOGLE_ONLY_ACCOUNT`: a conta foi criada com o Google e não tem senha.",
          "- `429 TOO_MANY_ATTEMPTS`: muitas tentativas. Tente de novo depois de `retryAt`.",
          "- `422 VALIDATION_ERROR`: campos inválidos.",
        ].join("\n"),
        tags: ["Autenticação"],
      },
    },
  );
