import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema } from "@ritmo/schemas";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import type { z } from "zod";
import { ApiError } from "../../../api/client";
import { getErrorMessage } from "../../../lib/errors";
import { useClearErrorOnChange } from "../../../lib/use-clear-error-on-change";
import { Alert } from "../../../ui/alert";
import { Button } from "../../../ui/button";
import { TextField } from "../../../ui/text-field";
import { TextLink } from "../../../ui/text-link";
import { forgotPassword } from "../api/auth";
import { type ConfirmEmailState, readResendAvailableAt } from "../lib/confirm-email-state";

type ForgotPasswordFormInput = z.input<typeof forgotPasswordSchema>;
type ForgotPasswordFormOutput = z.output<typeof forgotPasswordSchema>;

const codesHandledWithoutAlert = new Set(["VALIDATION_ERROR", "RESEND_COOLDOWN"]);

export function ForgotPasswordPage() {
  const navigate = useNavigate();

  const form = useForm<ForgotPasswordFormInput, unknown, ForgotPasswordFormOutput>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: { email: "" },
  });
  useClearErrorOnChange(form);

  const goToConfirmEmail = (state: ConfirmEmailState) => navigate("/confirmar-email", { state });

  const forgotPasswordMutation = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (payload, variables) => {
      goToConfirmEmail({ email: variables.email, resendAvailableAt: payload.resendAvailableAt });
    },
    onError: (error, variables) => {
      if (!(error instanceof ApiError)) return;
      if (error.code === "RESEND_COOLDOWN") {
        goToConfirmEmail({
          email: variables.email,
          resendAvailableAt: readResendAvailableAt(error.details.resendAvailableAt),
        });
        return;
      }
      for (const field of error.fields) {
        if (field.path === "email") form.setError("email", { message: field.message });
      }
    },
  });

  const apiError =
    forgotPasswordMutation.error instanceof ApiError ? forgotPasswordMutation.error : null;
  const formAlert = apiError && !codesHandledWithoutAlert.has(apiError.code) ? apiError : null;
  const isPending = forgotPasswordMutation.isPending;
  const { errors } = form.formState;

  const submit = form.handleSubmit((input) => forgotPasswordMutation.mutate(input));

  return (
    <div className="flex flex-col gap-6">
      <TextLink to="/entrar" variant="back">
        <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.5} />
        Voltar para entrar
      </TextLink>

      <header className="mb-2 flex flex-col gap-2">
        <h1 className="text-display text-text">Esqueceu a senha?</h1>
        <p className="text-body text-text-muted">
          Digite o e-mail da sua conta e mandamos um link para criar uma nova.
        </p>
      </header>

      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          autoFocus
          disabled={isPending}
          error={errors.email?.message}
          {...form.register("email")}
        />

        {formAlert ? <Alert variant="error">{getErrorMessage(formAlert.code)}</Alert> : null}

        <Button type="submit" fullWidth isLoading={isPending} loadingText="Enviando…">
          Enviar link
        </Button>
      </form>
    </div>
  );
}
