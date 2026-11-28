import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordFormSchema } from "@ritmo/schemas";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import type { z } from "zod";
import { Logo } from "../../components/logo";
import { Alert } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import { PasswordField } from "../../components/ui/password-field";
import { resetPassword, validateResetToken } from "../../lib/api/auth";
import { ApiError } from "../../lib/api/client";
import { queryKeys } from "../../lib/api/query-keys";
import { getErrorMessage } from "../../lib/errors";

type ResetPasswordFormInput = z.input<typeof resetPasswordFormSchema>;
type ResetPasswordFormOutput = z.output<typeof resetPasswordFormSchema>;

const skeletonBlock = "rounded-md bg-fill-1";

function ResetPasswordSkeleton() {
  return (
    <>
      <Logo />
      <div className="mt-10 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className={`h-9 w-72 ${skeletonBlock}`} />
          <div className={`h-6 w-56 ${skeletonBlock}`} />
        </div>
        <div className="flex flex-col gap-4">
          <div className={`h-12 w-full ${skeletonBlock}`} />
          <div className={`h-12 w-full ${skeletonBlock}`} />
        </div>
      </div>
    </>
  );
}

type ResetPasswordContentProps = {
  token: string;
};

function ResetPasswordContent({ token }: ResetPasswordContentProps) {
  const navigate = useNavigate();

  const validateQuery = useQuery({
    queryKey: queryKeys.resetToken(token),
    queryFn: () => validateResetToken(token),
  });

  const form = useForm<ResetPasswordFormInput, unknown, ResetPasswordFormOutput>({
    resolver: zodResolver(resetPasswordFormSchema),
    mode: "onTouched",
    defaultValues: { password: "", confirmPassword: "" },
  });

  const resetMutation = useMutation({
    mutationFn: (password: string) => resetPassword({ token, password }),
    onSuccess: () => navigate("/entrar", { replace: true, state: { passwordReset: true } }),
    onError: (error) => {
      if (!(error instanceof ApiError)) return;
      if (error.code === "RESET_TOKEN_EXPIRED") {
        navigate("/link-expirado", { replace: true });
        return;
      }
      for (const field of error.fields) {
        if (field.path === "password") form.setError("password", { message: field.message });
      }
    },
  });

  if (validateQuery.isPending) return <ResetPasswordSkeleton />;

  const validateError = validateQuery.error instanceof ApiError ? validateQuery.error : null;
  if (validateError?.code === "RESET_TOKEN_EXPIRED") {
    return <Navigate to="/link-expirado" replace />;
  }

  const apiError = resetMutation.error instanceof ApiError ? resetMutation.error : null;
  const formAlert =
    apiError && apiError.code !== "VALIDATION_ERROR" && apiError.code !== "RESET_TOKEN_EXPIRED"
      ? apiError
      : null;
  const isPending = resetMutation.isPending;
  const { errors } = form.formState;
  const submit = form.handleSubmit((input) => resetMutation.mutate(input.password));
  const email = validateQuery.data?.email;

  return (
    <>
      <Logo />
      <div className="mt-10 flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-display text-text">Crie uma nova senha</h1>
          {email ? <p className="text-body text-text-muted">Para a conta {email}.</p> : null}
        </header>

        {validateError ? (
          <Alert variant="error">{getErrorMessage(validateError.code)}</Alert>
        ) : (
          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <PasswordField
              label="Nova senha"
              autoComplete="new-password"
              placeholder="Mínimo de 8 caracteres"
              disabled={isPending}
              error={errors.password?.message}
              {...form.register("password")}
            />

            <PasswordField
              label="Repita a nova senha"
              autoComplete="new-password"
              placeholder="Digite de novo"
              disabled={isPending}
              error={errors.confirmPassword?.message}
              {...form.register("confirmPassword")}
            />

            {formAlert ? <Alert variant="error">{getErrorMessage(formAlert.code)}</Alert> : null}

            <Button type="submit" fullWidth isLoading={isPending} loadingText="Salvando…">
              Salvar nova senha
            </Button>
          </form>
        )}
      </div>
    </>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  if (token === "") return <Navigate to="/link-expirado" replace />;

  return <ResetPasswordContent token={token} />;
}
