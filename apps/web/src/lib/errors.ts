import type { ClientErrorCode } from "./api/client";

const errorMessages: Partial<Record<ClientErrorCode, string>> = {
  NETWORK_ERROR: "Sem conexão. Confira a internet e tente de novo.",
  INVALID_CREDENTIALS: "E-mail ou senha incorretos. Confira e tente de novo.",
  GOOGLE_ONLY_ACCOUNT:
    "Essa conta foi criada com o Google. Use “Continuar com Google” para entrar.",
  TOO_MANY_ATTEMPTS: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.",
  EMAIL_TAKEN: "Já existe uma conta com esse e-mail.",
  SESSION_EXPIRED: "Sua sessão expirou. Entre de novo para continuar.",
};

const fallbackMessage = "Algo deu errado do nosso lado. Tente de novo em instantes.";

export const getErrorMessage = (code: ClientErrorCode) => errorMessages[code] ?? fallbackMessage;
