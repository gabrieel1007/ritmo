import { useSearchParams } from "react-router";
import { Alert } from "../../../ui/alert";

export function GoogleSignInAlert() {
  const [searchParams] = useSearchParams();
  const error = searchParams.get("error");

  if (error === "google_cancelled") {
    return (
      <Alert variant="info">
        O login com Google foi cancelado. Tente de novo ou entre com e-mail.
      </Alert>
    );
  }

  if (error === "google_failed") {
    return (
      <Alert variant="error">
        Não deu pra entrar com o Google agora. Tente de novo em instantes.
      </Alert>
    );
  }

  return null;
}
