import { zodResolver } from "@hookform/resolvers/zod";
import { signUpSchema } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import type { z } from "zod";
import { ApiError } from "../../../api/client";
import { queryKeys } from "../../../api/query-keys";
import { useClearErrorOnChange } from "../../../lib/use-clear-error-on-change";
import { signUp } from "../api/auth";

type SignUpFormInput = z.input<typeof signUpSchema>;
type SignUpFormOutput = z.output<typeof signUpSchema>;

const formFields = new Set(["name", "email", "password"] as const);

const isFormField = (path: string): path is keyof SignUpFormInput =>
  formFields.has(path as keyof SignUpFormInput);

const fieldErrorCodes = new Set(["VALIDATION_ERROR", "EMAIL_TAKEN"]);

export const useSignUp = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const form = useForm<SignUpFormInput, unknown, SignUpFormOutput>({
    resolver: zodResolver(signUpSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: { name: "", email: "", password: "" },
  });
  useClearErrorOnChange(form);

  const signUpMutation = useMutation({
    mutationFn: signUp,
    onSuccess: (payload) => {
      queryClient.setQueryData(queryKeys.me, payload);
      navigate("/", { replace: true });
    },
    onError: (error) => {
      if (!(error instanceof ApiError)) return;
      for (const field of error.fields) {
        if (isFormField(field.path)) form.setError(field.path, { message: field.message });
      }
    },
  });

  const apiError = signUpMutation.error instanceof ApiError ? signUpMutation.error : null;
  const isEmailTaken = apiError?.code === "EMAIL_TAKEN";

  return {
    form,
    submit: form.handleSubmit((input) => signUpMutation.mutate(input)),
    isPending: signUpMutation.isPending,
    formAlert: apiError && !fieldErrorCodes.has(apiError.code) ? apiError : null,
    isEmailTaken,
    clearEmailTaken: () => {
      if (isEmailTaken) signUpMutation.reset();
    },
  };
};

export type SignUpState = ReturnType<typeof useSignUp>;
