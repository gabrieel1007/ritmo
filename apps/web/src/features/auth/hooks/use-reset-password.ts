import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordFormSchema } from "@ritmo/schemas";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import type { z } from "zod";
import { ApiError } from "../../../api/client";
import { useClearErrorOnChange } from "../../../lib/use-clear-error-on-change";
import { resetPassword } from "../api/auth";

type ResetPasswordFormInput = z.input<typeof resetPasswordFormSchema>;
type ResetPasswordFormOutput = z.output<typeof resetPasswordFormSchema>;

const codesHandledWithoutAlert = new Set(["VALIDATION_ERROR", "RESET_TOKEN_EXPIRED"]);

export const useResetPassword = (token: string) => {
  const navigate = useNavigate();

  const form = useForm<ResetPasswordFormInput, unknown, ResetPasswordFormOutput>({
    resolver: zodResolver(resetPasswordFormSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: { password: "", confirmPassword: "" },
  });
  useClearErrorOnChange(form);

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

  const apiError = resetMutation.error instanceof ApiError ? resetMutation.error : null;

  return {
    form,
    submit: form.handleSubmit((input) => resetMutation.mutate(input.password)),
    isPending: resetMutation.isPending,
    formAlert: apiError && !codesHandledWithoutAlert.has(apiError.code) ? apiError : null,
  };
};
