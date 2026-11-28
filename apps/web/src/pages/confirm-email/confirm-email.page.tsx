import { useMutation } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import { useState } from "react";
import { Navigate, useLocation } from "react-router";
import { StatusIcon } from "../../components/status-icon";
import { Alert } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import { TextLink } from "../../components/ui/text-link";
import { forgotPassword } from "../../lib/api/auth";
import { ApiError } from "../../lib/api/client";
import { parseConfirmEmailState, readResendAvailableAt } from "../../lib/confirm-email-state";
import { getErrorMessage } from "../../lib/errors";
import { useCountdown } from "./use-countdown";

const formatCountdown = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

type ConfirmEmailContentProps = {
  email: string;
  initialResendAvailableAt?: string;
};

function ConfirmEmailContent({ email, initialResendAvailableAt }: ConfirmEmailContentProps) {
  const [resendAvailableAt, setResendAvailableAt] = useState(initialResendAvailableAt);
  const secondsLeft = useCountdown(resendAvailableAt);
  const isCoolingDown = secondsLeft > 0;

  const resendMutation = useMutation({
    mutationFn: () => forgotPassword({ email }),
    onSuccess: (payload) => setResendAvailableAt(payload.resendAvailableAt),
    onError: (error) => {
      if (!(error instanceof ApiError)) return;
      if (error.code === "RESEND_COOLDOWN") {
        setResendAvailableAt(readResendAvailableAt(error.details.resendAvailableAt));
      }
    },
  });

  const apiError = resendMutation.error instanceof ApiError ? resendMutation.error : null;
  const resendError = apiError && apiError.code !== "RESEND_COOLDOWN" ? apiError : null;
  const isPending = resendMutation.isPending;

  return (
    <div className="flex flex-col gap-6">
      <StatusIcon icon={Mail} variant="primary" />

      <header className="flex flex-col gap-2">
        <h1 className="text-display text-text">Confira seu e-mail</h1>
        <p className="text-body text-text-muted">
          Se existir uma conta com <span className="text-text">{email}</span>, você vai receber um
          link em alguns minutos. Ele vale por 1 hora.
        </p>
      </header>

      <div className="flex flex-col gap-4">
        {resendError ? <Alert variant="error">{getErrorMessage(resendError.code)}</Alert> : null}

        <Button
          variant="secondary"
          fullWidth
          disabled={isCoolingDown || isPending}
          isLoading={isPending}
          loadingText="Enviando…"
          onClick={() => resendMutation.mutate()}
        >
          {isCoolingDown ? `Reenviar em ${formatCountdown(secondsLeft)}` : "Reenviar link"}
        </Button>

        <p className="text-center text-caption text-text-muted">
          Não chegou? Olhe a caixa de spam ou promoções.
        </p>
      </div>

      <p className="text-center text-small text-text-muted">
        Lembrou a senha? <TextLink to="/entrar">Voltar para entrar</TextLink>
      </p>
    </div>
  );
}

export function ConfirmEmailPage() {
  const location = useLocation();
  const state = parseConfirmEmailState(location.state);

  if (!state) return <Navigate to="/recuperar-senha" replace />;

  return (
    <ConfirmEmailContent email={state.email} initialResendAvailableAt={state.resendAvailableAt} />
  );
}
