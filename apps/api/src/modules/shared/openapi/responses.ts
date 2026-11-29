import { MAX_BODY_BYTES } from "../http/body-guard";

type ErrorExample = {
  code: string;
  message: string;
  summary: string;
  details?: Record<string, unknown>;
};

export const jsonResponse = (description: string, example: unknown) => ({
  description,
  content: { "application/json": { example } },
});

export const emptyResponse = (description: string) => ({ description });

export const redirectResponse = (description: string) => ({
  description,
  headers: {
    Location: { description: "Para onde o navegador vai", schema: { type: "string" as const } },
  },
});

export const errorResponse = (description: string, ...errors: ErrorExample[]) => ({
  description,
  content: {
    "application/json": {
      examples: Object.fromEntries(
        errors.map(({ code, message, summary, details }) => [
          code,
          { summary, value: { code, message, ...details } },
        ]),
      ),
    },
  },
});

export const validationError = (path: string, message: string) =>
  errorResponse("Dados inválidos", {
    code: "VALIDATION_ERROR",
    message: "Invalid request data",
    summary: "Campo inválido",
    details: { fields: [{ path, message }] },
  });

export const sessionErrors = {
  401: errorResponse(
    "Sem sessão ou sessão expirada",
    { code: "UNAUTHORIZED", message: "Sign in to continue", summary: "Sem o cookie de sessão" },
    { code: "SESSION_EXPIRED", message: "Session expired", summary: "A sessão venceu" },
  ),
};

export const bodyErrors = {
  400: errorResponse("Corpo que não é um JSON válido", {
    code: "INVALID_JSON",
    message: "Request body is not valid JSON",
    summary: "JSON malformado",
  }),
  413: errorResponse("Corpo maior que o limite", {
    code: "PAYLOAD_TOO_LARGE",
    message: "Request body is too large",
    summary: "Mais de 100 KB",
    details: { maxBytes: MAX_BODY_BYTES },
  }),
  415: errorResponse("Corpo que não é JSON", {
    code: "UNSUPPORTED_MEDIA_TYPE",
    message: "Request body must be JSON",
    summary: "Content-Type diferente de application/json",
  }),
};

export const goalNotFound = errorResponse("A meta não existe ou não é dessa pessoa", {
  code: "GOAL_NOT_FOUND",
  message: "Goal not found",
  summary: "Meta não encontrada",
});

export const invalidId = (path: string) => validationError(path, "Invalid UUID");
