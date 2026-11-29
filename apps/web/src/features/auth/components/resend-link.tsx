import { ApiErrorAlert } from "../../../components/api-error-alert";
import { Button } from "../../../ui/button";
import { useResendLink } from "../hooks/use-resend-link";
import { formatCountdown } from "../lib/format-countdown";

type ResendLinkProps = {
  email: string;
  initialResendAvailableAt?: string;
};

export function ResendLink({ email, initialResendAvailableAt }: ResendLinkProps) {
  const { resend, isPending, secondsLeft, resendError } = useResendLink(
    email,
    initialResendAvailableAt,
  );
  const isCoolingDown = secondsLeft > 0;

  return (
    <div className="flex flex-col gap-3">
      <ApiErrorAlert error={resendError} />

      <Button
        variant="secondary"
        fullWidth
        disabled={isCoolingDown || isPending}
        isLoading={isPending}
        loadingText="Enviando…"
        onClick={resend}
      >
        {isCoolingDown ? `Reenviar em ${formatCountdown(secondsLeft)}` : "Reenviar link"}
      </Button>

      <p className="text-center text-caption text-text-muted">
        Não chegou? Olhe a caixa de spam ou promoções.
      </p>
    </div>
  );
}
