import { Navigate } from "react-router";
import { ApiErrorAlert } from "../../../components/api-error-alert";
import { useResetToken } from "../hooks/use-reset-token";
import { AuthHeader } from "./auth-header";
import { ResetPasswordForm } from "./reset-password-form";
import { ResetPasswordSkeleton } from "./skeleton/reset-password-skeleton";

type ResetPasswordContentProps = {
  token: string;
};

export function ResetPasswordContent({ token }: ResetPasswordContentProps) {
  const resetToken = useResetToken(token);

  if (resetToken.isPending) return <ResetPasswordSkeleton />;
  if (resetToken.isExpired) return <Navigate to="/link-expirado" replace />;

  return (
    <div className="flex flex-col gap-6">
      <AuthHeader title="Crie uma nova senha">
        {resetToken.email ? `Para a conta ${resetToken.email}.` : null}
      </AuthHeader>

      {resetToken.error ? (
        <ApiErrorAlert error={resetToken.error} />
      ) : (
        <ResetPasswordForm token={token} />
      )}
    </div>
  );
}
