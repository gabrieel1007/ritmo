import { zodResolver } from "@hookform/resolvers/zod";
import { signInSchema } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import type { z } from "zod";
import { EmailDivider } from "../../components/email-divider";
import { GoogleIcon } from "../../components/google-icon";
import { Logo } from "../../components/logo";
import { Alert } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import { PasswordField } from "../../components/ui/password-field";
import { TextField } from "../../components/ui/text-field";
import { signIn } from "../../lib/api/auth";
import { ApiError } from "../../lib/api/client";
import { queryKeys } from "../../lib/api/query-keys";
import { getErrorMessage } from "../../lib/errors";

type SignInFormInput = z.input<typeof signInSchema>;
type SignInFormOutput = z.output<typeof signInSchema>;

type SignInLocationState = { sessionExpired?: boolean } | null;

const infoCodes = new Set(["GOOGLE_ONLY_ACCOUNT"]);

export function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const sessionExpired = (location.state as SignInLocationState)?.sessionExpired === true;

  const form = useForm<SignInFormInput, unknown, SignInFormOutput>({
    resolver: zodResolver(signInSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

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
      <div className="mt-10 flex flex-col gap-6">
        {sessionExpired && !formAlert ? (
          <Alert variant="info">{getErrorMessage("SESSION_EXPIRED")}</Alert>
        ) : null}

        <header className="flex flex-col gap-2">
          <h1 className="text-display text-text">Entrar</h1>
          <p className="text-body text-text-muted">
            Que bom te ver de novo. Continue de onde parou na sua semana.
          </p>
        </header>

        <div className="flex flex-col gap-4">
          <Button variant="outline" icon={<GoogleIcon />} fullWidth disabled>
            Continuar com Google
          </Button>

          {formAlert ? (
            <Alert variant={infoCodes.has(formAlert.code) ? "info" : "error"}>
              {getErrorMessage(formAlert.code)}
            </Alert>
          ) : null}

          <EmailDivider />
        </div>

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
            <Link
              to="/recuperar-senha"
              className="self-end rounded-sm text-small text-text-muted underline outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-focus"
            >
              Esqueci minha senha
            </Link>
          </div>

          <Button type="submit" fullWidth isLoading={isPending} loadingText="Entrando…">
            Entrar
          </Button>
        </form>

        <p className="text-center text-small text-text-muted">
          Ainda não tem conta?{" "}
          <Link
            to="/criar-conta"
            className="rounded-sm text-primary-text underline outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            Criar conta
          </Link>
        </p>
      </div>
    </>
  );
}
