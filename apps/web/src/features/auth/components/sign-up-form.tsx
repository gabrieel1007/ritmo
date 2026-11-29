import { MAX_EMAIL_LENGTH, MAX_NAME_LENGTH, MAX_PASSWORD_LENGTH } from "@ritmo/schemas";
import { Button } from "../../../ui/button";
import { PasswordField } from "../../../ui/password-field";
import { TextField } from "../../../ui/text-field";
import type { SignUpState } from "../hooks/use-sign-up";
import { EmailTakenMessage } from "./email-taken-message";

type SignUpFormProps = {
  signUp: SignUpState;
};

export function SignUpForm({ signUp }: SignUpFormProps) {
  const { form, submit, isPending, isEmailTaken, clearEmailTaken } = signUp;
  const { errors } = form.formState;
  const emailError = errors.email?.message ?? (isEmailTaken ? <EmailTakenMessage /> : undefined);

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <TextField
        label="Nome"
        autoComplete="name"
        maxLength={MAX_NAME_LENGTH}
        placeholder="Como podemos te chamar?"
        disabled={isPending}
        error={errors.name?.message}
        {...form.register("name")}
      />

      <TextField
        label="E-mail"
        type="email"
        autoComplete="email"
        maxLength={MAX_EMAIL_LENGTH}
        placeholder="voce@email.com"
        disabled={isPending}
        error={emailError}
        {...form.register("email", { onChange: clearEmailTaken })}
      />

      <PasswordField
        label="Senha"
        autoComplete="new-password"
        maxLength={MAX_PASSWORD_LENGTH}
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
  );
}
