import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema } from "@ritmo/schemas";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import type { z } from "zod";
import { ApiError } from "../../../api/client";
import { useClearErrorOnChange } from "../../../lib/use-clear-error-on-change";
import { forgotPassword } from "../api/auth";
import { type ConfirmEmailState, readResendAvailableAt } from "../lib/confirm-email-state";

type ForgotPasswordFormInput = z.input<typeof forgotPasswordSchema>;
type ForgotPasswordFormOutput = z.output<typeof forgotPasswordSchema>;

const codesHandledWithoutAlert = new Set(["VALIDATION_ERROR", "RESEND_COOLDOWN"]);

export const useForgotPassword = () => {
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

  return {
    form,
    submit: form.handleSubmit((input) => forgotPasswordMutation.mutate(input)),
    isPending: forgotPasswordMutation.isPending,
    formAlert: apiError && !codesHandledWithoutAlert.has(apiError.code) ? apiError : null,
  };
};
