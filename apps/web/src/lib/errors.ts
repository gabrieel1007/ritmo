import { ApiError, type ClientErrorCode } from "../api/client";

const errorMessages: Partial<Record<ClientErrorCode, string>> = {
  NETWORK_ERROR: "Sem conexão. Confira a internet e tente de novo.",
  INVALID_CREDENTIALS: "E-mail ou senha incorretos. Confira e tente de novo.",
  GOOGLE_ONLY_ACCOUNT:
    "Essa conta foi criada com o Google. Use “Continuar com Google” para entrar.",
  TOO_MANY_ATTEMPTS: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.",
  EMAIL_TAKEN: "Já existe uma conta com esse e-mail.",
  EMAIL_DELIVERY_FAILED: "Não deu pra enviar o e-mail agora. Tente de novo em alguns minutos.",
  SESSION_EXPIRED: "Sua sessão expirou. Entre de novo para continuar.",
};

const fallbackMessage = "Algo deu errado do nosso lado. Tente de novo em instantes.";

export const getErrorMessage = (code: ClientErrorCode) => errorMessages[code] ?? fallbackMessage;

const sessionErrorCodes = new Set<ClientErrorCode>(["UNAUTHORIZED", "SESSION_EXPIRED"]);

export const isSessionError = (error: unknown): error is ApiError =>
  error instanceof ApiError && sessionErrorCodes.has(error.code);
