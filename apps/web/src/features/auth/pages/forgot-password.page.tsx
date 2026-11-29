import { ArrowLeft } from "lucide-react";
import { TextLink } from "../../../ui/text-link";
import { AuthHeader } from "../components/auth-header";
import { ForgotPasswordForm } from "../components/forgot-password-form";

export function ForgotPasswordPage() {
  return (
    <div className="flex flex-col gap-6">
      <TextLink to="/entrar" variant="back">
        <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.5} />
        Voltar para entrar
      </TextLink>

      <AuthHeader title="Esqueceu a senha?">
        Digite o e-mail da sua conta e mandamos um link para criar uma nova.
      </AuthHeader>

      <ForgotPasswordForm />
    </div>
  );
}
