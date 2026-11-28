import { zodResolver } from "@hookform/resolvers/zod";
import { signUpSchema } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import type { z } from "zod";
import { EmailDivider } from "../../components/email-divider";
import { GoogleIcon } from "../../components/google-icon";
import { Logo } from "../../components/logo";
import { Alert } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import { PasswordField } from "../../components/ui/password-field";
import { TextField } from "../../components/ui/text-field";
import { signUp } from "../../lib/api/auth";
import { ApiError } from "../../lib/api/client";
import { queryKeys } from "../../lib/api/query-keys";
import { getErrorMessage } from "../../lib/errors";

type SignUpFormInput = z.input<typeof signUpSchema>;
type SignUpFormOutput = z.output<typeof signUpSchema>;

const formFields = new Set(["name", "email", "password"] as const);

const isFormField = (path: string): path is keyof SignUpFormInput =>
  formFields.has(path as keyof SignUpFormInput);

const fieldErrorCodes = new Set(["VALIDATION_ERROR", "EMAIL_TAKEN"]);

const linkClasses =
  "rounded-sm underline outline-none focus-visible:ring-2 focus-visible:ring-focus";

export function SignUpPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const form = useForm<SignUpFormInput, unknown, SignUpFormOutput>({
    resolver: zodResolver(signUpSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "" },
  });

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
        <Link to="/entrar" className={linkClasses}>
          Quer entrar?
        </Link>
      </>
    ) : undefined);

  return (
    <>
      <Logo />
      <div className="mt-10 flex flex-col gap-6">
        <header className="flex flex-col gap-2">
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
        </div>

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
            {...form.register("email", { onChange: () => isEmailTaken && signUpMutation.reset() })}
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

        <p className="text-center text-small text-text-muted">
          Já tem conta?{" "}
          <Link to="/entrar" className={`text-primary-text ${linkClasses}`}>
            Entrar
          </Link>
        </p>
      </div>
    </>
  );
}
