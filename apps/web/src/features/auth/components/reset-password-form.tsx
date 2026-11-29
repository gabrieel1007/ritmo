import { MAX_PASSWORD_LENGTH } from "@ritmo/schemas";
import { ApiErrorAlert } from "../../../components/api-error-alert";
import { Button } from "../../../ui/button";
import { PasswordField } from "../../../ui/password-field";
import { useResetPassword } from "../hooks/use-reset-password";

type ResetPasswordFormProps = {
  token: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const { form, submit, isPending, formAlert } = useResetPassword(token);
  const { errors } = form.formState;

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <PasswordField
        label="Nova senha"
        autoComplete="new-password"
        maxLength={MAX_PASSWORD_LENGTH}
        placeholder="Mínimo de 8 caracteres"
        disabled={isPending}
        error={errors.password?.message}
        {...form.register("password")}
      />

      <PasswordField
        label="Repita a nova senha"
        autoComplete="new-password"
        maxLength={MAX_PASSWORD_LENGTH}
        placeholder="Digite de novo"
        disabled={isPending}
        error={errors.confirmPassword?.message}
        {...form.register("confirmPassword")}
      />

      <ApiErrorAlert error={formAlert} />

      <Button type="submit" fullWidth isLoading={isPending} loadingText="Salvando…">
        Salvar nova senha
      </Button>
    </form>
  );
}
