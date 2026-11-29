import { MAX_EMAIL_LENGTH } from "@ritmo/schemas";
import { ApiErrorAlert } from "../../../components/api-error-alert";
import { Button } from "../../../ui/button";
import { TextField } from "../../../ui/text-field";
import { useForgotPassword } from "../hooks/use-forgot-password";

export function ForgotPasswordForm() {
  const { form, submit, isPending, formAlert } = useForgotPassword();
  const { errors } = form.formState;

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <TextField
        label="E-mail"
        type="email"
        autoComplete="email"
        maxLength={MAX_EMAIL_LENGTH}
        placeholder="voce@email.com"
        autoFocus
        disabled={isPending}
        error={errors.email?.message}
        {...form.register("email")}
      />

      <ApiErrorAlert error={formAlert} />

      <Button type="submit" fullWidth isLoading={isPending} loadingText="Enviando…">
        Enviar link
      </Button>
    </form>
  );
}
