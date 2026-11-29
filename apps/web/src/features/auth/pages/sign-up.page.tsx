import { ApiErrorAlert } from "../../../components/api-error-alert";
import { Logo } from "../../../components/logo";
import { TextLink } from "../../../ui/text-link";
import { AuthFooter } from "../components/auth-footer";
import { AuthHeader } from "../components/auth-header";
import { EmailDivider } from "../components/email-divider";
import { GoogleSignInButton } from "../components/google-sign-in-button";
import { SignUpForm } from "../components/sign-up-form";
import { useSignUp } from "../hooks/use-sign-up";

export function SignUpPage() {
  const signUp = useSignUp();

  return (
    <>
      <Logo />
      <div className="mt-6 flex flex-col gap-6">
        <AuthHeader title="Criar conta">
          Leva menos de um minuto. Depois é só cadastrar a primeira meta.
        </AuthHeader>

        <div className="flex flex-col gap-4">
          <GoogleSignInButton />
          <ApiErrorAlert error={signUp.formAlert} />
          <EmailDivider />
          <SignUpForm signUp={signUp} />
        </div>

        <AuthFooter>
          Já tem conta? <TextLink to="/entrar">Entrar</TextLink>
        </AuthFooter>
      </div>
    </>
  );
}
