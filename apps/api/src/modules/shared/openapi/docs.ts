import { timingSafeEqual } from "node:crypto";
import { openapi } from "@elysiajs/openapi";
import { Elysia } from "elysia";
import { z } from "zod";
import { env } from "../../../env";

const DOCS_PATH = "/openapi";

const digest = (value: string) => new Bun.CryptoHasher("sha256").update(value).digest();

const safeEquals = (received: string, expected: string) =>
  timingSafeEqual(digest(received), digest(expected));

const hasValidCredentials = (authorization: string | null) => {
  if (!authorization?.startsWith("Basic ")) return false;

  const decoded = Buffer.from(authorization.slice(6), "base64").toString();
  const separator = decoded.indexOf(":");
  if (separator === -1) return false;

  const user = decoded.slice(0, separator);
  const password = decoded.slice(separator + 1);

  const isUserValid = safeEquals(user, env.USER_OPENAPI);
  const isPasswordValid = safeEquals(password, env.PASSWORD_OPENAPI);

  return isUserValid && isPasswordValid;
};

const isDocsRequest = (url: string) => {
  const { pathname } = new URL(url);
  return pathname === DOCS_PATH || pathname.startsWith(`${DOCS_PATH}/`);
};

export const openapiDocs = new Elysia({ name: "shared.openapi-docs" })
  .onRequest(({ request }) => {
    if (!isDocsRequest(request.url)) return;
    if (hasValidCredentials(request.headers.get("authorization"))) return;

    return new Response("Acesso restrito à documentação da API", {
      status: 401,
      headers: {
        "www-authenticate": 'Basic realm="Ritmo API docs", charset="UTF-8"',
      },
    });
  })
  .use(
    openapi({
      path: DOCS_PATH,
      mapJsonSchema: { zod: z.toJSONSchema },
      documentation: {
        info: {
          title: "Ritmo API",
          version: "0.1.0",
          description: [
            "API do **Ritmo**: a pessoa cadastra metas semanais, define quantas vezes por semana quer fazer cada uma e marca cada vez que faz.",
            "",
            "## Como usar",
            "",
            "**Login**",
            "- Crie uma conta em `POST /api/auth/sign-up` ou entre em `POST /api/auth/sign-in`.",
            "- A API grava o cookie `ritmo_session`, que o navegador envia sozinho nas próximas chamadas.",
            "- As rotas marcadas com **Requer login** devolvem `401` sem esse cookie.",
            "",
            "**Fuso horário**",
            "- Envie o fuso do navegador no header `X-Timezone` (ex.: `America/Sao_Paulo`).",
            '- Ele define o que é "hoje" e a semana (domingo a sábado).',
            "",
            "**Erros**",
            '- Todo erro vem no formato `{ "code": "...", "message": "..." }`.',
            "- Use o `code` para decidir a mensagem na tela (ex.: `GOAL_TITLE_TAKEN`).",
            "- `422 VALIDATION_ERROR` indica campos inválidos no corpo ou na URL.",
          ].join("\n"),
        },
        tags: [
          { name: "Autenticação", description: "Cadastro, login, logout e recuperação de senha" },
          { name: "Usuários", description: "Dados da pessoa logada" },
          {
            name: "Metas",
            description: "Cadastrar, listar, editar, excluir, marcar e desfazer metas",
          },
          { name: "Semana", description: "Dados da tela 'Sua semana'" },
          { name: "Saúde", description: "Verificação de disponibilidade da API" },
        ],
      },
    }),
  );
