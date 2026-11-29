import { Elysia, t } from "elysia";
import { env } from "../../../env";
import { redirectResponse } from "../../shared/openapi/responses";
import { GoogleCallbackCommand } from "../commands/google-callback.command";
import type { GoogleCallbackHandler } from "../handlers/google-callback.handler";
import {
  decodeGoogleFlow,
  GOOGLE_FLOW_COOKIE,
  googleFlowCookieOptions,
} from "../helpers/google-flow-cookie";
import { SESSION_COOKIE, sessionCookieOptions } from "../services/auth-shared.service";

const webUrl = (path: string) => new URL(path, env.WEB_URL).toString();

export const googleCallbackController = (handler: GoogleCallbackHandler) =>
  new Elysia({ name: "auth.google-callback" }).get(
    "/google/callback",
    async ({ query, cookie, redirect }) => {
      const flow = decodeGoogleFlow(cookie[GOOGLE_FLOW_COOKIE].value);
      cookie[GOOGLE_FLOW_COOKIE].set({ value: "", ...googleFlowCookieOptions(), maxAge: 0 });

      if (query.error === "access_denied") {
        return redirect(webUrl("/entrar?error=google_cancelled"), 302);
      }

      if (!flow || !query.code || !query.state || query.state !== flow.state) {
        return redirect(webUrl("/entrar?error=google_failed"), 302);
      }

      try {
        const command = new GoogleCallbackCommand(
          query.code,
          flow.codeVerifier,
          flow.nonce,
          flow.timezone,
        );
        const { session } = await handler.execute(command);

        cookie[SESSION_COOKIE].set({
          value: session.token,
          ...sessionCookieOptions(session.expiresAt),
        });

        return redirect(webUrl("/"), 302);
      } catch (error) {
        console.error("[google] sign-in failed", error);
        return redirect(webUrl("/entrar?error=google_failed"), 302);
      }
    },
    {
      query: t.Object({
        code: t.Optional(t.String()),
        state: t.Optional(t.String()),
        error: t.Optional(t.String()),
      }),
      detail: {
        summary: "Retorno do login com o Google",
        description: [
          "Endereço de retorno do Google (`GOOGLE_REDIRECT_URI`). Confere o `state`, troca o código pelo token com o `code_verifier` (PKCE), valida o `id_token` (emissor, `aud`, validade e `nonce`), cria ou vincula a conta, inicia a sessão e redireciona para o front.",
          "",
          "**Regras**",
          "- Conta do Google já vinculada: entra nela.",
          "- E-mail já cadastrado com senha: vincula o Google à mesma conta (só com e-mail verificado pelo Google).",
          "- E-mail novo: cria a conta, sem senha.",
          "",
          "**Respostas**",
          "- `302` para `/`: sessão iniciada (cookie `ritmo_session`).",
          "- `302` para `/entrar?error=google_cancelled`: a pessoa cancelou no Google.",
          "- `302` para `/entrar?error=google_failed`: `state` inválido, cookie vencido ou erro no Google.",
        ].join("\n"),
        tags: ["Autenticação"],
        responses: {
          302: redirectResponse(
            "Para / com a sessão iniciada, ou para /entrar?error=google_cancelled ou google_failed",
          ),
        },
      },
    },
  );
