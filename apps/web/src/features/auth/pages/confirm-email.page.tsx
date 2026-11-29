import { Mail } from "lucide-react";
import { Navigate, useLocation } from "react-router";
import { StatusIcon } from "../../../components/status-icon";
import { TextLink } from "../../../ui/text-link";
import { ResendLink } from "../components/resend-link";
import { parseConfirmEmailState } from "../lib/confirm-email-state";

export function ConfirmEmailPage() {
  const location = useLocation();
  const state = parseConfirmEmailState(location.state);

  if (!state) return <Navigate to="/recuperar-senha" replace />;

  return (
    <div className="flex flex-col gap-8">
      <StatusIcon icon={Mail} variant="primary" />

      <header className="flex flex-col gap-2">
        <h1 className="text-display text-text">Confira seu e-mail</h1>
        <p className="text-body text-text-muted">
          Se existir uma conta com <span className="text-text">{state.email}</span>, você vai
          receber um link em alguns minutos. Ele vale por 1 hora.
        </p>
      </header>

      <ResendLink email={state.email} initialResendAvailableAt={state.resendAvailableAt} />

      <p className="text-center text-small text-text-muted">
        Lembrou a senha? <TextLink to="/entrar">Voltar para entrar</TextLink>
      </p>
    </div>
  );
}
