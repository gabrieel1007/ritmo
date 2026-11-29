import { Elysia, t } from "elysia";
import { env } from "../../../env";
import { parseTimezone } from "../../shared/helpers/calendar";
import { redirectResponse } from "../../shared/openapi/responses";
import { StartGoogleSignInCommand } from "../commands/start-google-sign-in.command";
import type { StartGoogleSignInHandler } from "../handlers/start-google-sign-in.handler";
import {
  encodeGoogleFlow,
  GOOGLE_FLOW_COOKIE,
  googleFlowCookieOptions,
} from "../helpers/google-flow-cookie";

export const googleSignInController = (handler: StartGoogleSignInHandler) =>
  new Elysia({ name: "auth.google-sign-in" }).get(
    "/google",
    ({ query, cookie, redirect }) => {
      try {
        const { authorizationUrl, flow } = handler.execute(
          new StartGoogleSignInCommand(parseTimezone(query.timezone)),
        );

        cookie[GOOGLE_FLOW_COOKIE].set({
          value: encodeGoogleFlow(flow),
          ...googleFlowCookieOptions(),
        });

        return redirect(authorizationUrl, 302);
      } catch {
        return redirect(new URL("/entrar?error=google_failed", env.WEB_URL).toString(), 302);
      }
    },
    {
      query: t.Object({ timezone: t.Optional(t.String()) }),
      detail: {
        summary: "Entrar ou criar conta com o Google",
        description: [
          "Começa o login com o Google: guarda `state`, `code_verifier` (PKCE) e `nonce` num cookie de 10 minutos e redireciona para a tela de login do Google.",
          "",
          "**Regras**",
          "- Abrir no navegador (é um redirecionamento, não uma chamada de API).",
          "- `timezone` (opcional): fuso IANA da pessoa, usado se a conta for criada agora.",
          "- Sem `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `GOOGLE_REDIRECT_URI`, redireciona para `/entrar?error=google_failed`.",
          "",
          "**Respostas**",
          "- `302`: para o Google ou, sem configuração, para `/entrar?error=google_failed`.",
        ].join("\n"),
        tags: ["Autenticação"],
        responses: {
          302: redirectResponse(
            "Para o Google ou, sem as variáveis GOOGLE_, para /entrar?error=google_failed",
          ),
        },
      },
    },
  );
