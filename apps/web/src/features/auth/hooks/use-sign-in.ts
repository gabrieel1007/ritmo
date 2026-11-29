import { zodResolver } from "@hookform/resolvers/zod";
import { signInSchema } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import type { z } from "zod";
import { ApiError } from "../../../api/client";
import { queryKeys } from "../../../api/query-keys";
import { useClearErrorOnChange } from "../../../lib/use-clear-error-on-change";
import { signIn } from "../api/auth";

type SignInFormInput = z.input<typeof signInSchema>;
type SignInFormOutput = z.output<typeof signInSchema>;

export const useSignIn = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const form = useForm<SignInFormInput, unknown, SignInFormOutput>({
    resolver: zodResolver(signInSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: { email: "", password: "" },
  });
  useClearErrorOnChange(form);

  const signInMutation = useMutation({
    mutationFn: signIn,
    onSuccess: (payload) => {
      queryClient.setQueryData(queryKeys.me, payload);
      navigate("/", { replace: true });
    },
    onError: (error) => {
      if (!(error instanceof ApiError)) return;
      for (const field of error.fields) {
        if (field.path === "email" || field.path === "password") {
          form.setError(field.path, { message: field.message });
        }
      }
    },
  });

  const apiError = signInMutation.error instanceof ApiError ? signInMutation.error : null;

  return {
    form,
    submit: form.handleSubmit((input) => signInMutation.mutate(input)),
    isPending: signInMutation.isPending,
    formAlert: apiError && apiError.code !== "VALIDATION_ERROR" ? apiError : null,
  };
};

export type SignInState = ReturnType<typeof useSignIn>;
