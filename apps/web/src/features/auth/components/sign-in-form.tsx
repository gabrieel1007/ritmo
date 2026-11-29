import { Button } from "../../../ui/button";
import { PasswordField } from "../../../ui/password-field";
import { TextField } from "../../../ui/text-field";
import { TextLink } from "../../../ui/text-link";
import type { SignInState } from "../hooks/use-sign-in";

type SignInFormProps = {
  signIn: SignInState;
};

export function SignInForm({ signIn }: SignInFormProps) {
  const { form, submit, isPending, formAlert } = signIn;
  const { errors } = form.formState;

  return (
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
  );
}
