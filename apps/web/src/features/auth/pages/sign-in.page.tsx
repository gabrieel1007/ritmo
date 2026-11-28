import { zodResolver } from "@hookform/resolvers/zod";
import { signInSchema } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router";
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
import { signIn } from "../api/auth";
import { EmailDivider } from "../components/email-divider";
import { GoogleSignInAlert } from "../components/google-sign-in-alert";
import { GoogleSignInButton } from "../components/google-sign-in-button";

type SignInFormInput = z.input<typeof signInSchema>;
type SignInFormOutput = z.output<typeof signInSchema>;

type SignInLocationState = { sessionExpired?: boolean; passwordReset?: boolean } | null;

const infoCodes = new Set(["GOOGLE_ONLY_ACCOUNT"]);

export function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const sessionExpired = (location.state as SignInLocationState)?.sessionExpired === true;
  const passwordReset = (location.state as SignInLocationState)?.passwordReset === true;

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
  const formAlert = apiError && apiError.code !== "VALIDATION_ERROR" ? apiError : null;
  const isPending = signInMutation.isPending;
  const { errors } = form.formState;

  const submit = form.handleSubmit((input) => signInMutation.mutate(input));

  return (
    <>
      <Logo />
      <div className="mt-6 flex flex-col gap-6">
        {passwordReset ? (
          <Alert variant="success">Senha alterada. Entre com a nova senha.</Alert>
        ) : null}

        {sessionExpired && !formAlert ? (
          <Alert variant="info">{getErrorMessage("SESSION_EXPIRED")}</Alert>
        ) : null}

        <header className="mb-2 flex flex-col gap-2">
          <h1 className="text-display text-text">Entrar</h1>
          <p className="text-body text-text-muted">
            Que bom te ver de novo. Continue de onde parou na sua semana.
          </p>
        </header>

        <div className="flex flex-col gap-4">
          <GoogleSignInButton />
          <GoogleSignInAlert />

          {formAlert ? (
            <Alert variant={infoCodes.has(formAlert.code) ? "info" : "error"}>
              {getErrorMessage(formAlert.code)}
            </Alert>
          ) : null}

          <EmailDivider />

          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <TextField
              label="E-mail"
              type="email"
              autoComplete="email"
              placeholder="voce@email.com"
              disabled={isPending}
              error={errors.email?.message}
              {...form.register("email")}
            />

            <div className="flex flex-col gap-3">
              <PasswordField
                label="Senha"
                autoComplete="current-password"
                placeholder="Sua senha"
                disabled={isPending}
                error={errors.password?.message}
                invalid={formAlert?.code === "INVALID_CREDENTIALS"}
                {...form.register("password")}
              />
              <TextLink to="/recuperar-senha" variant="muted" layoutClassName="self-end">
                Esqueci minha senha
              </TextLink>
            </div>

            <Button type="submit" fullWidth isLoading={isPending} loadingText="Entrando…">
              Entrar
            </Button>
          </form>
        </div>

        <p className="mt-2 text-center text-small text-text-muted">
          Ainda não tem conta? <TextLink to="/criar-conta">Criar conta</TextLink>
        </p>
      </div>
    </>
  );
}
