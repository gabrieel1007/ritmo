import { ApiErrorAlert } from "../../../components/api-error-alert";
import { Logo } from "../../../components/logo";
import { TextLink } from "../../../ui/text-link";
import { AuthFooter } from "../components/auth-footer";
import { AuthHeader } from "../components/auth-header";
import { EmailDivider } from "../components/email-divider";
import { GoogleSignInAlert } from "../components/google-sign-in-alert";
import { GoogleSignInButton } from "../components/google-sign-in-button";
import { SignInForm } from "../components/sign-in-form";
import { SignInNotices } from "../components/sign-in-notices";
import { useSignIn } from "../hooks/use-sign-in";

const infoCodes = new Set(["GOOGLE_ONLY_ACCOUNT"]);

export function SignInPage() {
  const signIn = useSignIn();
  const { formAlert } = signIn;

  return (
    <>
      <Logo />
      <div className="mt-6 flex flex-col gap-6">
        <SignInNotices hideSessionExpired={formAlert !== null} />

        <AuthHeader title="Entrar">
          Que bom te ver de novo. Continue de onde parou na sua semana.
        </AuthHeader>

        <div className="flex flex-col gap-4">
          <GoogleSignInButton />
          <GoogleSignInAlert />
          <ApiErrorAlert
            error={formAlert}
            variant={formAlert && infoCodes.has(formAlert.code) ? "info" : "error"}
          />
          <EmailDivider />
          <SignInForm signIn={signIn} />
        </div>

        <AuthFooter>
          Ainda não tem conta? <TextLink to="/criar-conta">Criar conta</TextLink>
        </AuthFooter>
      </div>
    </>
  );
}
