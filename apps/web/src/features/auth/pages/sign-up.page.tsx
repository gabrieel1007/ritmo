import { zodResolver } from "@hookform/resolvers/zod";
import { signUpSchema } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import type { z } from "zod";
import { ApiError } from "../../../api/client";
import { queryKeys } from "../../../api/query-keys";
import { Logo } from "../../../components/logo";
import { getErrorMessage } from "../../../lib/errors";
import { useClearErrorOnChange } from "../../../lib/use-clear-error-on-change";
import { Alert } from "../../../ui/alert";
import { Button } from "../../../ui/button";
import { PasswordField } from "../../../ui/password-field";
import { TextField } from "../../../ui/text-field";
import { TextLink } from "../../../ui/text-link";
import { signUp } from "../api/auth";
import { EmailDivider } from "../components/email-divider";
import { GoogleIcon } from "../components/google-icon";

type SignUpFormInput = z.input<typeof signUpSchema>;
type SignUpFormOutput = z.output<typeof signUpSchema>;

const formFields = new Set(["name", "email", "password"] as const);

const isFormField = (path: string): path is keyof SignUpFormInput =>
  formFields.has(path as keyof SignUpFormInput);

const fieldErrorCodes = new Set(["VALIDATION_ERROR", "EMAIL_TAKEN"]);

export function SignUpPage() {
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
  const formAlert = apiError && !fieldErrorCodes.has(apiError.code) ? apiError : null;
  const isEmailTaken = apiError?.code === "EMAIL_TAKEN";
  const isPending = signUpMutation.isPending;
  const { errors } = form.formState;

  const submit = form.handleSubmit((input) => signUpMutation.mutate(input));

  const emailError =
    errors.email?.message ??
    (isEmailTaken ? (
      <>
        {getErrorMessage("EMAIL_TAKEN")}{" "}
        <TextLink to="/entrar" variant="inherit">
          Quer entrar?
        </TextLink>
      </>
    ) : undefined);

  return (
    <>
      <Logo />
      <div className="mt-6 flex flex-col gap-6">
        <header className="mb-2 flex flex-col gap-2">
          <h1 className="text-display text-text">Criar conta</h1>
          <p className="text-body text-text-muted">
            Leva menos de um minuto. Depois é só cadastrar a primeira meta.
          </p>
        </header>

        <div className="flex flex-col gap-4">
          <Button variant="outline" icon={<GoogleIcon />} fullWidth disabled>
            Continuar com Google
          </Button>

          {formAlert ? <Alert variant="error">{getErrorMessage(formAlert.code)}</Alert> : null}

          <EmailDivider />

          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <TextField
              label="Nome"
              autoComplete="name"
              placeholder="Como podemos te chamar?"
              disabled={isPending}
              error={errors.name?.message}
              {...form.register("name")}
            />

            <TextField
              label="E-mail"
              type="email"
              autoComplete="email"
              placeholder="voce@email.com"
              disabled={isPending}
              error={emailError}
              {...form.register("email", {
                onChange: () => isEmailTaken && signUpMutation.reset(),
              })}
            />

            <PasswordField
              label="Senha"
              autoComplete="new-password"
              placeholder="Crie uma senha"
              description="Mínimo de 8 caracteres."
              disabled={isPending}
              error={errors.password?.message}
              {...form.register("password")}
            />

            <Button type="submit" fullWidth isLoading={isPending} loadingText="Criando conta…">
              Criar conta
            </Button>
          </form>
        </div>

        <p className="mt-2 text-center text-small text-text-muted">
          Já tem conta? <TextLink to="/entrar">Entrar</TextLink>
        </p>
      </div>
    </>
  );
}
